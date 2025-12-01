import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

declare global {
  interface Window {
    ZohoAnalytics: any;
  }
}

@Component({
  selector: 'app-view-viewer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './view-viewer.component.html',
  styleUrls: ['./view-viewer.component.css'],
})
export class ViewViewerComponent implements OnInit, OnDestroy {
  @Input() embedUrl: string = '';
  @Input() viewName: string = '';
  @Output() close = new EventEmitter<void>();

  isFullscreen = false;
  isLoading = true;
  safeEmbedUrl: SafeResourceUrl | null = null;

  constructor(private sanitizer: DomSanitizer) {}

  ngOnInit() {
    if (this.embedUrl) {
      this.safeEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.embedUrl);
      // Simulate loading completion after iframe loads
      setTimeout(() => {
        this.isLoading = false;
      }, 1500);
    }
  }

  ngOnDestroy() {
    // Cleanup if needed
  }

  onClose() {
    this.close.emit();
  }

  toggleFullscreen() {
    this.isFullscreen = !this.isFullscreen;
  }

  onIframeLoad() {
    this.isLoading = false;
  }
}
