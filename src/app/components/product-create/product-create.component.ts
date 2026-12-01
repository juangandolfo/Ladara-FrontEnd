import {CommonModule} from '@angular/common';
import {Component, DestroyRef, inject} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {ProductService} from '../../services/product.service';

@Component({
  selector: 'app-product-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './product-create.component.html',
  styleUrls: ['./product-create.component.css']
})
export class ProductCreateComponent {
  private readonly products = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = new FormGroup({
    name: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]}),
    category: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.maxLength(50), Validators.pattern(/\S/)]}),
    price: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(99999999.99), Validators.pattern(/^\d+(\.\d{1,2})?$/)]),
    stock: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(2147483647), Validators.pattern(/^\d+$/)]),
    description: new FormControl('', {nonNullable: true}),
    code: new FormControl('', {nonNullable: true, validators: [Validators.maxLength(50)]})
  });

  image: File | null = null;
  imageError: string | null = null;
  error: string | null = null;
  success: string | null = null;
  isSaving = false;
  isDragging = false;

  selectImage(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) this.setImage(input.files);
    input.value = '';
  }

  dropImage(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    if (event.dataTransfer?.files.length) this.setImage(event.dataTransfer.files);
  }

  dragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  removeImage(): void {
    this.image = null;
    this.imageError = null;
  }

  private setImage(files: FileList): void {
    this.image = null;
    if (files.length !== 1) {
      this.imageError = 'Seleccioná una sola imagen.';
      return;
    }
    const file = files[0];
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024 || file.size === 0) {
      this.imageError = 'Elegí una imagen JPG, PNG o WebP de hasta 5 MB.';
      return;
    }
    this.imageError = null;
    this.image = file;
  }

  submit(): void {
    if (this.isSaving) return;
    this.error = null;
    this.success = null;
    this.form.markAllAsTouched();
    if (this.form.invalid || this.imageError) return;

    const value = this.form.getRawValue();
    if (value.price === null || value.stock === null) return;

    this.isSaving = true;
    this.products.createProduct({
      name: value.name.trim(),
      category: value.category.trim(),
      price: value.price,
      stock: value.stock,
      description: value.description.trim() || undefined,
      code: value.code.trim() || undefined
    }, this.image).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => {
        this.isSaving = false;
        if (!response.success || !response.data) {
          this.error = 'No se pudo crear el producto. Revisá los datos e intentá nuevamente.';
          return;
        }
        this.success = 'Producto creado correctamente.';
        this.form.reset();
        this.removeImage();
      },
      error: () => {
        this.isSaving = false;
        this.error = 'No se pudo crear el producto. Revisá los datos e intentá nuevamente.';
      }
    });
  }
}
