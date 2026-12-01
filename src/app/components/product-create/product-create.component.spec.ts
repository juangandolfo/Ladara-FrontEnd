import { TestBed } from '@angular/core/testing';
import { Type } from '@angular/core';
import { of, throwError } from 'rxjs';
import { routes } from '../../app.routes';
import { ProductService } from '../../services/product.service';
import { provideRouter } from '@angular/router';

describe('Product creation screen', () => {
  const service = {createProduct: jest.fn()};

  async function render() {
    const component = routes.find(route => route.path === 'dashboard/productos/nuevo')?.component;
    expect(component).toBeDefined();
    if (!component) throw new Error('Product creation route is missing');
    await TestBed.configureTestingModule({
      imports: [component],
      providers: [provideRouter([]), {provide: ProductService, useValue: service}]
    }).compileComponents();
    const fixture = TestBed.createComponent(component as Type<object>);
    fixture.detectChanges();
    return fixture;
  }

  function setValue(element: HTMLElement, name: string, value: string): void {
    const input = element.querySelector<HTMLInputElement>(`[formControlName="${name}"]`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  beforeEach(() => {
    service.createProduct.mockReset();
    service.createProduct.mockReturnValue(of({success: true, data: {id: 1}}));
  });

  it('creates a product without an image and shows confirmation', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;
    setValue(element, 'name', 'Guantes');
    setValue(element, 'category', 'Salud');
    setValue(element, 'price', '12');
    setValue(element, 'stock', '3');
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(service.createProduct).toHaveBeenCalledWith(
      jasmine.objectContaining({name: 'Guantes', category: 'Salud', price: 12, stock: 3}), null
    );
    expect(element.textContent).toContain('Producto creado');
  });

  it('does not submit invalid input and displays an error on server failure', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    expect(service.createProduct).not.toHaveBeenCalled();
    setValue(element, 'name', 'Mascarilla');
    setValue(element, 'category', 'Salud');
    setValue(element, 'price', '10');
    setValue(element, 'stock', '2');
    service.createProduct.mockReturnValue(throwError(() => new Error('network')));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('No se pudo crear');
  });

  it('accepts a dropped image and includes it in the product request', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;
    const image = new File(['image'], 'guantes.png', {type: 'image/png'});
    const drop = new Event('drop', {bubbles: true, cancelable: true});
    Object.defineProperty(drop, 'dataTransfer', {value: {files: [image]}});
    element.querySelector('.drop-area')!.dispatchEvent(drop);
    setValue(element, 'name', 'Guantes');
    setValue(element, 'category', 'Salud');
    setValue(element, 'price', '12');
    setValue(element, 'stock', '3');
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    expect(service.createProduct).toHaveBeenCalledWith(jasmine.objectContaining({name: 'Guantes'}), image);
  });

  it('rejects invalid images without submitting the product', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;
    const drop = new Event('drop', {bubbles: true, cancelable: true});
    Object.defineProperty(drop, 'dataTransfer', {value: {files: [new File(['bad'], 'bad.svg', {type: 'image/svg+xml'})]}});
    element.querySelector('.drop-area')!.dispatchEvent(drop);
    setValue(element, 'name', 'Guantes');
    setValue(element, 'category', 'Salud');
    setValue(element, 'price', '12');
    setValue(element, 'stock', '3');
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(service.createProduct).not.toHaveBeenCalled();
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('JPG, PNG o WebP');
  });
});
