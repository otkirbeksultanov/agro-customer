import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-loading-spinner',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="spinner-overlay" [class.full-page]="fullPage" [class.hidden]="!isVisible">
      <div class="spinner-container">
        <div class="premium-spinner">
          <div class="dot"></div>
          <div class="dot"></div>
          <div class="dot"></div>
          <div class="dot"></div>
          <div class="dot"></div>
        </div>
        <p class="loading-text" *ngIf="text">{{ text }}</p>
      </div>
    </div>
  `,
    styles: [`
    .spinner-overlay {
      display: flex;
      align-items: center;
      justify-content: center;
      transition: opacity 0.5s ease, visibility 0.5s ease;
      opacity: 1;
      visibility: visible;
      background: #ffffff;
      z-index: 10000;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      width: 100%;
      height: 100%;
    }

    .spinner-overlay.hidden {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }

    .spinner-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px;
    }

    .full-page {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: #ffffff;
      z-index: 20000;
      backdrop-filter: blur(0);
    }

    .premium-spinner {
      position: relative;
      width: 60px;
      height: 60px;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .dot {
      position: absolute;
      width: 12px;
      height: 12px;
      background: #4CAF50;
      border-radius: 50%;
      animation: dot-wave 1.5s infinite ease-in-out;
    }

    .dot:nth-child(1) { transform: rotate(0deg) translate(20px); animation-delay: 0.1s; }
    .dot:nth-child(2) { transform: rotate(72deg) translate(20px); animation-delay: 0.2s; }
    .dot:nth-child(3) { transform: rotate(144deg) translate(20px); animation-delay: 0.3s; }
    .dot:nth-child(4) { transform: rotate(216deg) translate(20px); animation-delay: 0.4s; }
    .dot:nth-child(5) { transform: rotate(288deg) translate(20px); animation-delay: 0.5s; }

    @keyframes dot-wave {
      0%, 100% {
        opacity: 0.3;
        transform: scale(1);
      }
      50% {
        opacity: 1;
        transform: scale(1.5);
        background: #2E7D32;
      }
    }

    .loading-text {
      margin-top: 20px;
      font-size: 16px;
      font-weight: 600;
      color: #2E7D32;
      letter-spacing: 1px;
      text-transform: uppercase;
      animation: pulse-text 1.5s infinite;
    }

    @keyframes pulse-text {
      0%, 100% { opacity: 0.6; }
      50% { opacity: 1; }
    }
  `]
})
export class LoadingSpinnerComponent {
    @Input() text: string = 'Загрузка...';
    @Input() fullPage: boolean = false;
    @Input() isVisible: boolean = true;
}
