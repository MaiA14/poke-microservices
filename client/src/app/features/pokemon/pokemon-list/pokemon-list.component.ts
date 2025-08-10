import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy, HostListener } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { PokemonService } from '../../../services/pokemon.service';
import { AuthService } from '../../../services/auth.service';
import { SwalService } from '../../../services/swal.service';
import { Pokemon, CreatePokemonDto, UpdatePokemonDto } from '../../../models/pokemon.model';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-pokemon-list',
  templateUrl: './pokemon-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PokemonListComponent implements OnInit, OnDestroy {
  pokemon: Pokemon[] = []; // Store all loaded Pokemon
  loading = false;
  loadingMore = false; // For lazy loading indicator
  total = 0;
  limit = 20; // Load 20 Pokemon at a time for smoother infinite scrolling
  offset = 0;
  hasMorePokemon = true; // Track if there are more Pokemon to load
  
  nameFilter = new FormControl('');
  typeFilter = new FormControl('');
  
  addPokemonForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    type: new FormControl('', [Validators.required]),
    image: new FormControl('', [Validators.required, Validators.pattern('https?://.+')])
  });
  
  editPokemonForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    type: new FormControl('', [Validators.required]),
    image: new FormControl('', [Validators.required, Validators.pattern('https?://.+')])
  });
  
  addingPokemon = false;
  updatingPokemon = false;
  selectedPokemon: Pokemon | null = null;

  constructor(
    private pokemonService: PokemonService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private authService: AuthService,
    private swalService: SwalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPokemon(true); // true for initial load
    
    // Setup search filters with debounce
    this.nameFilter.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe(() => {
      this.resetAndLoad();
    });

    this.typeFilter.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe(() => {
      this.resetAndLoad();
    });

    // Initialize tooltips after component initializes
    setTimeout(() => {
      this.initializeTooltips();
    }, 100);
  }

  ngOnDestroy(): void {
    // Clean up any subscriptions if needed
  }

  @HostListener('window:scroll', ['$event'])
  onWindowScroll(): void {
    if (this.loadingMore || !this.hasMorePokemon) return;
    
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop;
    
    // Load more when user is near the bottom (within 100px)
    if (windowHeight + scrollTop >= documentHeight - 100) {
      this.loadMorePokemon();
    }
  }

  private resetAndLoad(): void {
    this.pokemon = [];
    this.offset = 0;
    this.hasMorePokemon = true;
    this.loadPokemon(true);
  }

  private loadMorePokemon(): void {
    if (!this.loadingMore && this.hasMorePokemon) {
      this.loadPokemon(false);
    }
  }

  loadPokemon(reset: boolean = true): void {
    if (reset) {
      this.loading = true;
      this.pokemon = [];
      this.offset = 0;
      this.hasMorePokemon = true;
    } else {
      this.loadingMore = true;
    }

    this.pokemonService.getAllPokemon(
      this.limit,
      this.offset,
      this.nameFilter.value || undefined,
      this.typeFilter.value || undefined
    ).subscribe({
      next: (response: any[]) => {
        try {
          if (response && Array.isArray(response)) {
            if (reset) {
              this.pokemon = response;
            } else {
              // Append new items for infinite scroll
              this.pokemon = [...this.pokemon, ...response];
            }
            
            this.total = this.pokemon.length;
            this.offset += this.limit;
            
            // Check if we have more items to load
            this.hasMorePokemon = response.length === this.limit;
          } else {
            console.error('Invalid response format:', response);
            this.pokemon = [];
          }
        } catch (error) {
          console.error('Error processing Pokemon response:', error);
          this.pokemon = [];
        }
      },
      error: (error) => {
        console.error('Error loading Pokemon:', error);
        this.snackBar.open('Error loading Pokemon', 'Close', { duration: 3000 });
        this.pokemon = [];
      },
      complete: () => {
        this.loading = false;
        this.loadingMore = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Method called by ngx-infinite-scroll
  onScroll(): void {
    if (!this.loadingMore && this.hasMorePokemon) {
      this.loadPokemon(false);
    }
  }

  private initializeTooltips(): void {
    // Initialize Bootstrap tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
      return new (window as any).bootstrap.Tooltip(tooltipTriggerEl);
    });
  }

  // Pagination methods removed - using Load More instead

  // TrackBy function for better performance in ngFor
  trackByPokemonId(index: number, pokemon: Pokemon): string {
    return pokemon._id;
  }

  deletePokemon(id: string): void {
    if (!this.authService.isAuthenticated()) {
      this.swalService.warning('Authentication Required', 'Please log in to delete Pokemon');
      return;
    }

    this.swalService.deleteConfirm().then((result) => {
      if (result.isConfirmed) {
        this.pokemonService.deletePokemon(id).subscribe({
          next: () => {
            this.swalService.success('Deleted!', 'Pokemon has been deleted successfully.');
            // Remove from array immediately for instant feedback
            this.pokemon = this.pokemon.filter((p: Pokemon) => p._id !== id);
            this.total = this.pokemon.length;
          },
          error: (error) => {
            if (error.status === 401) {
              this.swalService.warning('Authentication Required', 'Please log in to delete Pokemon');
            } else {
              this.swalService.error('Error!', 'Failed to delete Pokemon');
            }
          }
        });
      }
    });
  }

  clearFilters(): void {
    this.nameFilter.setValue('');
    this.typeFilter.setValue('');
    this.resetAndLoad();
  }

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    if (target) {
      target.style.display = 'none';
    }
  }

  private closeModal(modalId: string): void {
    try {
      console.log('Attempting to close modal:', modalId);
      const modalElement = document.getElementById(modalId);
      console.log('Modal element found:', !!modalElement);
      
      if (modalElement) {
        // Try multiple approaches to close the modal
        const modal = new (window as any).bootstrap.Modal(modalElement);
        modal.hide();
        
        // Force hide with jQuery if available
        if ((window as any).$) {
          (window as any).$(`#${modalId}`).modal('hide');
        }
        
        // Remove modal backdrop if it exists
        const backdrop = document.querySelector('.modal-backdrop');
        if (backdrop) {
          console.log('Removing backdrop');
          backdrop.remove();
        }
        
        // Remove modal-open class from body
        if (document.body.classList.contains('modal-open')) {
          console.log('Removing modal-open class');
          document.body.classList.remove('modal-open');
        }
        
        // Force remove any remaining modal-related styles
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
        
        // Force hide the modal by setting display to none
        modalElement.style.display = 'none';
        modalElement.classList.remove('show');
        
        // Remove any remaining modal-related classes
        modalElement.classList.remove('modal-open');
        
        console.log('Modal close attempt completed');
      } else {
        console.error('Modal element not found:', modalId);
      }
    } catch (error) {
      console.error('Error closing modal:', error);
    }
  }

  openAddPokemonModal(): void {
    this.addPokemonForm.reset();
    try {
      const modalElement = document.getElementById('addPokemonModal');
      if (modalElement) {
        const modal = new (window as any).bootstrap.Modal(modalElement);
        modal.show();
      }
    } catch (error) {
      console.error('Error opening modal:', error);
    }
  }

  openEditPokemonModal(pokemon: Pokemon): void {
    this.selectedPokemon = pokemon;
    this.editPokemonForm.patchValue({
      name: pokemon.name,
      type: pokemon.type,
      image: pokemon.image
    });
    try {
      const modalElement = document.getElementById('editPokemonModal');
      if (modalElement) {
        const modal = new (window as any).bootstrap.Modal(modalElement);
        modal.show();
      }
    } catch (error) {
      console.error('Error opening modal:', error);
    }
  }

  addPokemon(): void {
    if (!this.authService.isAuthenticated()) {
      this.swalService.warning('Authentication Required', 'Please log in to add Pokemon');
      return;
    }
    if (this.addPokemonForm.valid && !this.addingPokemon) {
      this.addingPokemon = true;
      const pokemonData: CreatePokemonDto = {
        name: this.addPokemonForm.value.name || '',
        type: this.addPokemonForm.value.type || '',
        image: this.addPokemonForm.value.image || ''
      };

      this.pokemonService.createPokemon(pokemonData).subscribe({
        next: (newPokemon: Pokemon) => {
          this.addingPokemon = false;
          this.addPokemonForm.reset();
          
          // Close the modal FIRST
          this.closeModal('addPokemonModal');
          
          // Add to array immediately for instant feedback
          this.pokemon.unshift(newPokemon);
          this.total = this.pokemon.length;
          this.cdr.detectChanges();
          
          // Show success popup AFTER modal is closed
          setTimeout(() => {
            this.swalService.success('Success!', 'Pokemon has been added successfully.');
          }, 200);
        },
        error: (error) => {
          if (error.status === 401) {
            this.swalService.warning('Authentication Required', 'Please log in to add Pokemon');
          } else {
            this.swalService.error('Error!', 'Failed to add Pokemon');
          }
          this.addingPokemon = false;
        }
      });
    }
  }

  updatePokemon(): void {
    if (!this.authService.isAuthenticated()) {
      this.swalService.warning('Authentication Required', 'Please log in to update Pokemon');
      return;
    }
    if (this.editPokemonForm.valid && this.selectedPokemon && !this.updatingPokemon) {
      this.updatingPokemon = true;
      const pokemonData: UpdatePokemonDto = {
        name: this.editPokemonForm.value.name || undefined,
        type: this.editPokemonForm.value.type || undefined,
        image: this.editPokemonForm.value.image || undefined
      };

      this.pokemonService.updatePokemon(this.selectedPokemon._id, pokemonData).subscribe({
        next: (updatedPokemon: Pokemon) => {
          this.updatingPokemon = false;
          this.selectedPokemon = null;
          
          // Close the modal FIRST
          this.closeModal('editPokemonModal');
          
          // Update in array immediately for instant feedback
          const index = this.pokemon.findIndex((p: Pokemon) => p._id === updatedPokemon._id);
          if (index !== -1) {
            this.pokemon[index] = updatedPokemon;
          }
          this.cdr.detectChanges();
          
          // Show success popup AFTER modal is closed
          setTimeout(() => {
            this.swalService.success('Updated!', 'Pokemon has been updated successfully.');
          }, 200);
        },
        error: (error) => {
          if (error.status === 401) {
            this.swalService.warning('Authentication Required', 'Please log in to update Pokemon');
          } else {
            this.swalService.error('Error!', 'Failed to update Pokemon');
          }
          this.updatingPokemon = false;
        }
      });
    }
  }
} 