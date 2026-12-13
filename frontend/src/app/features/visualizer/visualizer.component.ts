import { Component, ElementRef, Inject, Input, OnChanges, OnInit, PLATFORM_ID, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Point, ProjectService, RoomProject } from '../../core/services/project.service';

interface PaintSwatch {
  name: string;
  code: string;
  hex: string;
  lrv: number;
  category: 'Neutrals' | 'Blues & Greens' | 'Warm Earth' | 'Bold Accents';
}

interface FinishOption {
  name: 'Matte' | 'Eggshell' | 'Satin' | 'Semi-Gloss';
  sheen: string;
  bestFor: string;
  surfaceClass: string;
}

type RoomLighting = 'daylight' | 'warm' | 'evening';

@Component({
  selector: 'app-visualizer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './visualizer.component.html',
  styleUrls: ['./visualizer.component.scss']
})
export class VisualizerComponent implements OnInit, OnChanges {
  @ViewChild('roomCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Input() roomImageSrc = '';
  @Input() existingProject: RoomProject | null = null;

  private isBrowser: boolean;
  private ctx!: CanvasRenderingContext2D;
  private baseImage!: HTMLImageElement;
  private originalImageData!: ImageData;
  imageLoaded = false;

  editingProjectId: string | null = null;

  // Smart wall selection tools
  toolMode: 'wand' | 'brush' | 'eraser' | 'polygon' = 'wand';
  wandTolerance = 28;
  brushSize = 26;
  isDrawing = false;

  // Hover cursor preview
  hoverPoint: Point | null = null;

  // Prominent Before/After Curtain (starts at 55% so users immediately see Painted vs Original)
  splitPercentage = 55;
  isDraggingSplit = false;

  // Ambient Room Lighting Simulation
  lightingMode: RoomLighting = 'daylight';

  // Single wall configuration with optional Dual-Tone support
  wallConfig = {
    maskData: null as Uint8Array | null,
    polygons: [] as Point[][],
    hex: '#638068',
    dualToneEnabled: false,
    secondaryHex: '#EDE6D6',
    dualToneDirection: 'horizontal' as 'horizontal' | 'vertical',
    dualToneSplit: 55,
    activeToneSlot: 'primary' as 'primary' | 'secondary',
    opacity: 0.90,
    finish: 'Matte' as FinishOption['name']
  };

  currentPolygon: Point[] = [];
  projectName = 'Living Room Makeover';
  statusMessage = 'Click on any wall with the Magic Wand to isolate it—windows, plants, and furniture stay untouched.';

  activeCategory: 'All' | PaintSwatch['category'] = 'All';
  categories: ('All' | PaintSwatch['category'])[] = ['All', 'Neutrals', 'Blues & Greens', 'Warm Earth', 'Bold Accents'];

  palette: PaintSwatch[] = [
    { name: 'Sage Meadow', code: 'SW-6178', hex: '#638068', lrv: 21, category: 'Blues & Greens' },
    { name: 'Ocean Breeze', code: 'BM-1635', hex: '#3B6E8C', lrv: 16, category: 'Blues & Greens' },
    { name: 'Mint Frost', code: 'DL-4402', hex: '#78B89F', lrv: 43, category: 'Blues & Greens' },
    { name: 'Eucalyptus Mist', code: 'FB-284', hex: '#8FA395', lrv: 36, category: 'Blues & Greens' },
    { name: 'Warm Alabaster', code: 'SW-7008', hex: '#EDE6D6', lrv: 82, category: 'Neutrals' },
    { name: 'Soft Linen', code: 'BM-OC65', hex: '#E4DDD0', lrv: 74, category: 'Neutrals' },
    { name: 'Greige Stone', code: 'SW-7029', hex: '#B9B2A6', lrv: 46, category: 'Neutrals' },
    { name: 'Charcoal Slate', code: 'BM-HC166', hex: '#3E444B', lrv: 7, category: 'Neutrals' },
    { name: 'Terracotta Clay', code: 'FB-296', hex: '#C06C54', lrv: 24, category: 'Warm Earth' },
    { name: 'Mustard Ochre', code: 'SW-6691', hex: '#C68B2C', lrv: 32, category: 'Warm Earth' },
    { name: 'Warm Sand', code: 'BM-2158', hex: '#D4B499', lrv: 51, category: 'Warm Earth' },
    { name: 'Dusty Rose', code: 'FB-246', hex: '#B97A7A', lrv: 27, category: 'Warm Earth' },
    { name: 'Midnight Navy', code: 'BM-HC154', hex: '#1E2D42', lrv: 4, category: 'Bold Accents' },
    { name: 'Emerald Forest', code: 'SW-6468', hex: '#244D3C', lrv: 8, category: 'Bold Accents' },
    { name: 'Soft Lavender', code: 'BM-1416', hex: '#8E7CC3', lrv: 28, category: 'Bold Accents' },
    { name: 'Burgundy Plum', code: 'FB-299', hex: '#5E2B38', lrv: 6, category: 'Bold Accents' }
  ];

  finishes: FinishOption[] = [
    {
      name: 'Matte',
      sheen: '0–5% Sheen',
      bestFor: 'Chalky, non-reflective architectural finish',
      surfaceClass: 'surface-matte'
    },
    {
      name: 'Eggshell',
      sheen: '10–25% Sheen',
      bestFor: 'Soft velvety glow for living & bedrooms',
      surfaceClass: 'surface-eggshell'
    },
    {
      name: 'Satin',
      sheen: '25–35% Sheen',
      bestFor: 'Smooth pearl luster, washable & durable',
      surfaceClass: 'surface-satin'
    },
    {
      name: 'Semi-Gloss',
      sheen: '35–70% Sheen',
      bestFor: 'Crisp specular highlights & high reflection',
      surfaceClass: 'surface-semigloss'
    }
  ];

  get filteredPalette(): PaintSwatch[] {
    if (this.activeCategory === 'All') return this.palette;
    return this.palette.filter((c) => c.category === this.activeCategory);
  }

  get activeEditingHex(): string {
    return this.wallConfig.dualToneEnabled && this.wallConfig.activeToneSlot === 'secondary'
      ? this.wallConfig.secondaryHex
      : this.wallConfig.hex;
  }

  get activeColorMeta(): PaintSwatch {
    const targetHex = this.activeEditingHex;
    return (
      this.palette.find((c) => c.hex.toLowerCase() === targetHex.toLowerCase()) || {
        name: 'Custom Studio Mix',
        code: 'CUSTOM',
        hex: targetHex,
        lrv: this.estimateLrv(targetHex),
        category: 'Neutrals'
      }
    );
  }

  constructor(
    private projectService: ProjectService,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (this.isBrowser) {
      this.baseImage = new Image();
    }
  }

  ngOnInit(): void {
    if (!this.isBrowser) {
      return;
    }
    this.ctx = this.canvasRef.nativeElement.getContext('2d', { willReadFrequently: true })!;
    if (this.existingProject) {
      this.hydrateFromExistingProject(this.existingProject);
    }
    if (this.roomImageSrc) {
      this.loadImage(this.roomImageSrc);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.isBrowser) {
      return;
    }
    if (changes['existingProject'] && this.existingProject) {
      this.hydrateFromExistingProject(this.existingProject);
      if (this.imageLoaded && this.wallConfig.maskData) {
        const canvas = this.canvasRef.nativeElement;
        if (this.existingProject.wall?.maskBase64) {
          this.restoreMaskFromBase64(this.existingProject.wall.maskBase64, canvas.width, canvas.height);
        } else {
          this.wallConfig.maskData.fill(0);
          this.floodFillWall(Math.floor(canvas.width * 0.5), Math.floor(canvas.height * 0.3));
          this.renderCanvas();
        }
      }
    }
    if (changes['roomImageSrc'] && this.roomImageSrc && this.ctx) {
      this.loadImage(this.roomImageSrc);
    }
  }

  private hydrateFromExistingProject(project: RoomProject): void {
    this.editingProjectId = project._id || null;
    this.projectName = project.projectName;
    if (project.wall) {
      const w = project.wall as RoomProject['wall'] & {
        dualToneEnabled?: boolean;
        secondaryHex?: string;
        dualToneDirection?: 'horizontal' | 'vertical';
        dualToneSplit?: number;
      };
      this.wallConfig.hex = w.hexApplied || '#638068';
      this.wallConfig.finish = (w.finish as FinishOption['name']) || 'Matte';
      this.wallConfig.opacity = w.opacity ?? 0.90;
      this.wallConfig.polygons = w.polygonCoordinates || [];
      this.wallConfig.dualToneEnabled = Boolean(w.dualToneEnabled);
      this.wallConfig.secondaryHex = w.secondaryHex || '#EDE6D6';
      this.wallConfig.dualToneDirection = w.dualToneDirection || 'horizontal';
      this.wallConfig.dualToneSplit = w.dualToneSplit ?? 55;
    }
    this.statusMessage = `Editing "${project.projectName}" — adjust colors, dual-tone split, or finish and click Update Design.`;
  }

  loadImage(src: string): void {
    if (!this.isBrowser) return;
    this.baseImage = new Image();
    this.baseImage.crossOrigin = 'anonymous';
    this.baseImage.onload = () => this.initCanvasSize();
    this.baseImage.onerror = () => {
      this.baseImage = new Image();
      this.baseImage.onload = () => this.initCanvasSize();
      this.baseImage.src = src;
    };
    this.baseImage.src = src;
  }

  private initCanvasSize(): void {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = 900;
    canvas.height = Math.round((this.baseImage.height / this.baseImage.width) * 900);

    this.ctx.drawImage(this.baseImage, 0, 0, canvas.width, canvas.height);
    this.originalImageData = this.ctx.getImageData(0, 0, canvas.width, canvas.height);

    const totalPixels = canvas.width * canvas.height;
    this.wallConfig.maskData = new Uint8Array(totalPixels);
    this.imageLoaded = true;

    if (this.existingProject?.wall?.maskBase64) {
      this.restoreMaskFromBase64(this.existingProject.wall.maskBase64, canvas.width, canvas.height);
    } else if (this.existingProject) {
      this.floodFillWall(Math.floor(canvas.width * 0.5), Math.floor(canvas.height * 0.3));
      this.renderCanvas();
    } else {
      this.renderCanvas();
    }
  }

  private encodeMaskToBase64(): string {
    const canvas = this.canvasRef.nativeElement;
    const mask = this.wallConfig.maskData;
    if (!mask) return '';

    const temp = document.createElement('canvas');
    temp.width = canvas.width;
    temp.height = canvas.height;
    const tCtx = temp.getContext('2d')!;
    const imgData = tCtx.createImageData(canvas.width, canvas.height);

    for (let i = 0; i < mask.length; i++) {
      if (mask[i] === 1) {
        const idx = i * 4;
        imgData.data[idx] = 255;
        imgData.data[idx + 3] = 255;
      }
    }
    tCtx.putImageData(imgData, 0, 0);
    return temp.toDataURL('image/png');
  }

  private restoreMaskFromBase64(maskUrl: string, width: number, height: number): void {
    const maskImg = new Image();
    maskImg.onload = () => {
      const temp = document.createElement('canvas');
      temp.width = width;
      temp.height = height;
      const tCtx = temp.getContext('2d')!;
      tCtx.drawImage(maskImg, 0, 0, width, height);
      const pixels = tCtx.getImageData(0, 0, width, height).data;
      const mask = this.wallConfig.maskData!;

      let restoredCount = 0;
      for (let i = 0; i < mask.length; i++) {
        if (pixels[i * 4 + 3] > 128 || pixels[i * 4] > 128) {
          mask[i] = 1;
          restoredCount++;
        } else {
          mask[i] = 0;
        }
      }

      if (restoredCount === 0) {
        this.floodFillWall(Math.floor(width * 0.5), Math.floor(height * 0.3));
      }
      this.renderCanvas();
    };
    maskImg.onerror = () => {
      this.floodFillWall(Math.floor(width * 0.5), Math.floor(height * 0.3));
      this.renderCanvas();
    };
    maskImg.src = maskUrl;
  }

  private getCanvasPoint(event: MouseEvent): Point {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const scaleX = this.canvasRef.nativeElement.width / rect.width;
    const scaleY = this.canvasRef.nativeElement.height / rect.height;
    return {
      x: Math.floor((event.clientX - rect.left) * scaleX),
      y: Math.floor((event.clientY - rect.top) * scaleY)
    };
  }

  // Interactive Before/After Curtain Controls
  startSplitDrag(event: MouseEvent): void {
    event.stopPropagation();
    this.isDraggingSplit = true;
  }

  onStageMouseMove(event: MouseEvent): void {
    if (!this.isDraggingSplit || !this.imageLoaded) return;
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const pct = ((event.clientX - rect.left) / rect.width) * 100;
    this.splitPercentage = Math.min(100, Math.max(0, Math.round(pct)));
    this.renderCanvas();
  }

  stopSplitDrag(): void {
    this.isDraggingSplit = false;
  }

  setSplitPreset(pct: number): void {
    this.splitPercentage = pct;
    this.renderCanvas();
  }

  onCanvasMouseDown(event: MouseEvent): void {
    if (!this.imageLoaded || this.isDraggingSplit) return;
    const pt = this.getCanvasPoint(event);

    if (this.toolMode === 'wand') {
      this.floodFillWall(pt.x, pt.y);
      this.statusMessage = 'Wall isolated! Drag the Before/After handle across the wall to compare.';
      this.renderCanvas();
      return;
    }

    if (this.toolMode === 'brush' || this.toolMode === 'eraser') {
      this.isDrawing = true;
      this.paintMaskCircle(pt.x, pt.y, this.brushSize / 2, this.toolMode === 'brush' ? 1 : 0);
      this.renderCanvas();
      return;
    }

    if (this.currentPolygon.length >= 3) {
      const start = this.currentPolygon[0];
      if (Math.hypot(pt.x - start.x, pt.y - start.y) < 18) {
        this.closePolygon();
        return;
      }
    }
    this.currentPolygon.push(pt);
    this.renderCanvas();
  }

  onCanvasMouseMove(event: MouseEvent): void {
    if (!this.imageLoaded) return;
    const pt = this.getCanvasPoint(event);
    this.hoverPoint = pt;

    if (this.isDrawing && (this.toolMode === 'brush' || this.toolMode === 'eraser')) {
      this.paintMaskCircle(pt.x, pt.y, this.brushSize / 2, this.toolMode === 'brush' ? 1 : 0);
    }
    this.renderCanvas();
  }

  onCanvasMouseLeave(): void {
    this.isDrawing = false;
    this.hoverPoint = null;
    this.renderCanvas();
  }

  onCanvasMouseUp(): void {
    this.isDrawing = false;
  }

  private floodFillWall(startX: number, startY: number): void {
    const canvas = this.canvasRef.nativeElement;
    const { width, height } = canvas;
    if (startX < 0 || startX >= width || startY < 0 || startY >= height) return;

    const mask = this.wallConfig.maskData!;
    const data = this.originalImageData.data;
    const visited = new Uint8Array(width * height);

    const startIdx = (startY * width + startX) * 4;
    const seedR = data[startIdx];
    const seedG = data[startIdx + 1];
    const seedB = data[startIdx + 2];

    const toleranceSq = this.wandTolerance * this.wandTolerance * 3;
    const queue = new Int32Array(width * height);
    let head = 0;
    let tail = 0;

    const startPos = startY * width + startX;
    queue[tail++] = startPos;
    visited[startPos] = 1;

    while (head < tail) {
      const pos = queue[head++];
      const x = pos % width;
      const y = (pos - x) / width;

      const idx = pos * 4;
      const dr = data[idx] - seedR;
      const dg = data[idx + 1] - seedG;
      const db = data[idx + 2] - seedB;

      if (dr * dr + dg * dg + db * db <= toleranceSq) {
        mask[pos] = 1;

        if (x > 0 && !visited[pos - 1]) {
          visited[pos - 1] = 1;
          queue[tail++] = pos - 1;
        }
        if (x < width - 1 && !visited[pos + 1]) {
          visited[pos + 1] = 1;
          queue[tail++] = pos + 1;
        }
        if (y > 0 && !visited[pos - width]) {
          visited[pos - width] = 1;
          queue[tail++] = pos - width;
        }
        if (y < height - 1 && !visited[pos + width]) {
          visited[pos + width] = 1;
          queue[tail++] = pos + width;
        }
      }
    }
  }

  private paintMaskCircle(cx: number, cy: number, radius: number, value: 0 | 1): void {
    const { width, height } = this.canvasRef.nativeElement;
    const mask = this.wallConfig.maskData!;

    const rSq = radius * radius;
    const minX = Math.max(0, Math.floor(cx - radius));
    const maxX = Math.min(width - 1, Math.ceil(cx + radius));
    const minY = Math.max(0, Math.floor(cy - radius));
    const maxY = Math.min(height - 1, Math.ceil(cy + radius));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= rSq) {
          mask[y * width + x] = value;
        }
      }
    }
  }

  closePolygon(): void {
    if (this.currentPolygon.length < 3) return;
    const { width, height } = this.canvasRef.nativeElement;
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tCtx = tempCanvas.getContext('2d')!;
    tCtx.fillStyle = '#ffffff';
    tCtx.beginPath();
    this.currentPolygon.forEach((p, i) => (i === 0 ? tCtx.moveTo(p.x, p.y) : tCtx.lineTo(p.x, p.y)));
    tCtx.closePath();
    tCtx.fill();

    const polyPixels = tCtx.getImageData(0, 0, width, height).data;
    const mask = this.wallConfig.maskData!;
    for (let i = 0; i < mask.length; i++) {
      if (polyPixels[i * 4 + 3] > 128) mask[i] = 1;
    }

    this.wallConfig.polygons.push([...this.currentPolygon]);
    this.currentPolygon = [];
    this.renderCanvas();
  }

  clearWall(): void {
    if (this.wallConfig.maskData) {
      this.wallConfig.maskData.fill(0);
    }
    this.wallConfig.polygons = [];
    this.currentPolygon = [];
    this.statusMessage = 'Selection cleared. Click on any wall with the Magic Wand to begin.';
    this.renderCanvas();
  }

  toggleDualTone(enabled: boolean): void {
    this.wallConfig.dualToneEnabled = enabled;
    if (!enabled) {
      this.wallConfig.activeToneSlot = 'primary';
    }
    this.renderCanvas();
  }

  selectColor(hex: string): void {
    if (this.wallConfig.dualToneEnabled && this.wallConfig.activeToneSlot === 'secondary') {
      this.wallConfig.secondaryHex = hex;
    } else {
      this.wallConfig.hex = hex;
    }
    this.renderCanvas();
  }

  selectFinish(finish: FinishOption['name']): void {
    this.wallConfig.finish = finish;
    this.renderCanvas();
  }

  setLighting(mode: RoomLighting): void {
    this.lightingMode = mode;
    this.renderCanvas();
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  private estimateLrv(hex: string): number {
    const { r, g, b } = this.hexToRgb(hex);
    return Math.round(((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255) * 100);
  }

  renderCanvas(): void {
    if (!this.isBrowser || !this.imageLoaded || !this.originalImageData) return;

    const canvas = this.canvasRef.nativeElement;
    const { width, height } = canvas;
    const output = new ImageData(new Uint8ClampedArray(this.originalImageData.data), width, height);
    const outData = output.data;
    const origData = this.originalImageData.data;

    const splitX = Math.floor((this.splitPercentage / 100) * width);

    const finishProfile: Record<string, { contrast: number; baseLift: number; specular: number }> = {
      'Matte':      { contrast: 0.82, baseLift: 0.14, specular: 0.00 },
      'Eggshell':   { contrast: 0.95, baseLift: 0.06, specular: 0.08 },
      'Satin':      { contrast: 1.12, baseLift: 0.00, specular: 0.24 },
      'Semi-Gloss': { contrast: 1.32, baseLift: -0.05, specular: 0.48 }
    };

    const lightingTint: Record<RoomLighting, { r: number; g: number; b: number }> = {
      daylight: { r: 1.00, g: 1.00, b: 1.02 },
      warm:     { r: 1.08, g: 0.98, b: 0.84 },
      evening:  { r: 0.78, g: 0.82, b: 0.92 }
    };

    const mask = this.wallConfig.maskData;
    if (mask) {
      const primaryRgb = this.hexToRgb(this.wallConfig.hex);
      const secondaryRgb = this.hexToRgb(this.wallConfig.secondaryHex);
      const alpha = this.wallConfig.opacity;
      const profile = finishProfile[this.wallConfig.finish] || finishProfile['Matte'];
      const tint = lightingTint[this.lightingMode];

      const dualBoundary =
        this.wallConfig.dualToneDirection === 'horizontal'
          ? Math.floor((this.wallConfig.dualToneSplit / 100) * height)
          : Math.floor((this.wallConfig.dualToneSplit / 100) * width);

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < splitX; x++) {
          const pos = y * width + x;
          if (mask[pos] === 1) {
            const idx = pos * 4;
            const r = origData[idx];
            const g = origData[idx + 1];
            const b = origData[idx + 2];

            const useSecondary =
              this.wallConfig.dualToneEnabled &&
              (this.wallConfig.dualToneDirection === 'horizontal' ? y >= dualBoundary : x >= dualBoundary);
            const target = useSecondary ? secondaryRgb : primaryRgb;

            const rawLum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const contrastedLum = ((rawLum - 0.55) * profile.contrast + 0.55 + profile.baseLift) * 1.18;
            const shadedLum = Math.min(1.3, Math.max(0.22, contrastedLum));

            const highlightFactor = Math.max(0, (rawLum - 0.58) / 0.42);
            const specularGlow = Math.pow(highlightFactor, 1.6) * profile.specular * 255;

            const paintedR = Math.min(255, (target.r * shadedLum + specularGlow) * tint.r);
            const paintedG = Math.min(255, (target.g * shadedLum + specularGlow) * tint.g);
            const paintedB = Math.min(255, (target.b * shadedLum + specularGlow) * tint.b);

            outData[idx] = r * (1 - alpha) + paintedR * alpha;
            outData[idx + 1] = g * (1 - alpha) + paintedG * alpha;
            outData[idx + 2] = b * (1 - alpha) + paintedB * alpha;
          }
        }
      }
    }

    this.ctx.putImageData(output, 0, 0);

    // Draw live circular cursor ring for Brush / Eraser
    if (this.hoverPoint && (this.toolMode === 'brush' || this.toolMode === 'eraser')) {
      this.ctx.save();
      this.ctx.strokeStyle = this.toolMode === 'brush' ? '#ffffff' : '#ef4444';
      this.ctx.lineWidth = 2;
      this.ctx.setLineDash([4, 3]);
      this.ctx.beginPath();
      this.ctx.arc(this.hoverPoint.x, this.hoverPoint.y, this.brushSize / 2, 0, Math.PI * 2);
      this.ctx.stroke();
      this.ctx.restore();
    }
  }

  saveDesign(saveAsNew = false): void {
    const savedHover = this.hoverPoint;
    const savedSplit = this.splitPercentage;
    this.hoverPoint = null;
    this.splitPercentage = 100;
    this.renderCanvas();

    const previewImageUrl = this.canvasRef.nativeElement.toDataURL('image/jpeg', 0.85);
    const maskBase64 = this.encodeMaskToBase64();

    this.hoverPoint = savedHover;
    this.splitPercentage = savedSplit;
    this.renderCanvas();

    const payload = {
      projectName: this.projectName || 'Untitled Room Makeover',
      originalImageUrl: this.roomImageSrc,
      previewImageUrl,
      wall: {
        polygonCoordinates: this.wallConfig.polygons,
        maskBase64,
        hexApplied: this.wallConfig.hex,
        finish: this.wallConfig.finish,
        opacity: this.wallConfig.opacity,
        dualToneEnabled: this.wallConfig.dualToneEnabled,
        secondaryHex: this.wallConfig.secondaryHex,
        dualToneDirection: this.wallConfig.dualToneDirection,
        dualToneSplit: this.wallConfig.dualToneSplit
      }
    };

    if (this.editingProjectId && !saveAsNew) {
      this.projectService.updateProject(this.editingProjectId, payload).subscribe({
        next: () => {
          this.statusMessage = 'Design changes updated in your gallery!';
          alert('Design updated successfully!');
        },
        error: (err: HttpErrorResponse) => {
          alert(err.error?.message || `Failed to update design (HTTP ${err.status})`);
        }
      });
      return;
    }

    this.projectService.saveProject(payload).subscribe({
      next: (created: RoomProject) => {
        this.editingProjectId = created._id || null;
        this.statusMessage = 'New design saved to your Saved Designs gallery!';
        alert('Design saved successfully!');
      },
      error: (err: HttpErrorResponse) => {
        alert(err.error?.message || `Failed to save design (HTTP ${err.status})`);
      }
    });
  }

  downloadImage(): void {
    const savedHover = this.hoverPoint;
    const savedSplit = this.splitPercentage;
    this.hoverPoint = null;
    this.splitPercentage = 100;
    this.renderCanvas();

    const link = document.createElement('a');
    link.download = `${this.projectName.replace(/\s+/g, '_')}.png`;
    link.href = this.canvasRef.nativeElement.toDataURL('image/png');
    link.click();

    this.hoverPoint = savedHover;
    this.splitPercentage = savedSplit;
    this.renderCanvas();
  }
}