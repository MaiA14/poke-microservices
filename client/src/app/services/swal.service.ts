import { Injectable } from '@angular/core';
import { ThemeService } from './theme.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class SwalService {
  constructor(private themeService: ThemeService) {}

  private getThemeConfig() {
    const currentTheme = this.themeService.getCurrentTheme();
    
    if (currentTheme === 'dark') {
      return {
        background: '#2d2d2d',
        color: '#ffffff',
        titleColor: '#ffffff',
        textColor: '#e0e0e0',
        confirmButtonColor: '#26A69A',
        cancelButtonColor: '#666666',
        iconColor: '#26A69A',
        backdrop: 'rgba(0, 0, 0, 0.8)',
        border: '#404040'
      };
    } else {
      return {
        background: '#ffffff',
        color: '#2f3542',
        titleColor: '#2f3542',
        textColor: '#495057',
        confirmButtonColor: '#26A69A',
        cancelButtonColor: '#6c757d',
        iconColor: '#26A69A',
        backdrop: 'rgba(0, 0, 0, 0.4)',
        border: '#dee2e6'
      };
    }
  }

  private getBaseConfig() {
    const theme = this.getThemeConfig();
    return {
      customClass: {
        popup: 'swal2-custom-popup',
        title: 'swal2-custom-title',
        content: 'swal2-custom-content',
        confirmButton: 'swal2-custom-confirm',
        cancelButton: 'swal2-custom-cancel'
      },
      background: theme.background,
      color: theme.color,
      backdrop: theme.backdrop,
      allowOutsideClick: true,
      allowEscapeKey: true,
      allowEnterKey: true,
      stopKeydownPropagation: false,
      showConfirmButton: true,
      showCancelButton: false,
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      confirmButtonColor: theme.confirmButtonColor,
      cancelButtonColor: theme.cancelButtonColor,
      timer: undefined,
      timerProgressBar: false,
      reverseButtons: false,
      focusConfirm: true,
      focusCancel: false,
      showCloseButton: false,
      showClass: {
        popup: 'swal2-show',
        backdrop: 'swal2-backdrop-show',
        icon: 'swal2-icon-show'
      },
      hideClass: {
        popup: 'swal2-hide',
        backdrop: 'swal2-backdrop-hide',
        icon: 'swal2-icon-hide'
      }
    };
  }

  success(title: string, text?: string) {
    const config = this.getBaseConfig();
    return Swal.fire({
      ...config,
      title,
      text,
      icon: 'success',
      iconColor: this.getThemeConfig().iconColor
    });
  }

  error(title: string, text?: string) {
    const config = this.getBaseConfig();
    return Swal.fire({
      ...config,
      title,
      text,
      icon: 'error',
      iconColor: '#dc3545'
    });
  }

  warning(title: string, text?: string) {
    const config = this.getBaseConfig();
    return Swal.fire({
      ...config,
      title,
      text,
      icon: 'warning',
      iconColor: '#ffc107'
    });
  }

  info(title: string, text?: string) {
    const config = this.getBaseConfig();
    return Swal.fire({
      ...config,
      title,
      text,
      icon: 'info',
      iconColor: '#17a2b8'
    });
  }

  confirm(title: string, text?: string, confirmText: string = 'Yes', cancelText: string = 'Cancel') {
    const config = this.getBaseConfig();
    return Swal.fire({
      ...config,
      title,
      text,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      iconColor: this.getThemeConfig().iconColor
    });
  }

  deleteConfirm(title: string = 'Are you sure?', text: string = "You won't be able to revert this!") {
    const config = this.getBaseConfig();
    return Swal.fire({
      ...config,
      title,
      text,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc3545',
      cancelButtonColor: this.getThemeConfig().cancelButtonColor,
      iconColor: '#ffc107'
    });
  }

  custom(options: any) {
    const config = this.getBaseConfig();
    return Swal.fire({
      ...config,
      ...options
    });
  }
} 