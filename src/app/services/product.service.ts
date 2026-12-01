import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';
import {CreateProductDto, FilterProductsApiResponse, Product, ProductFilterDto} from './models/product.models';
import {ApiResponse} from './models/base.model';
import {GetCategoriesResponse} from './models/order.model';
import {BrowserStorageService} from './browser-storage.service';
import {APP_CONFIG} from '../config/app.config';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  localhost = APP_CONFIG.PRODUCT_API_ORIGIN;
  private baseUrl = `${this.localhost}/api/products`;

  constructor(
    private http: HttpClient,
    private readonly storage: BrowserStorageService
  ) {
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.storage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  filterProductsQuery(filters: ProductFilterDto): Observable<FilterProductsApiResponse> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<FilterProductsApiResponse>(`${this.baseUrl}/query`, {
      params,
      headers: this.getAuthHeaders()
    });
  }

  getAllCategories(): Observable<GetCategoriesResponse> {
    return this.http.get<ApiResponse<string[]>>(`${this.baseUrl}/categories`, {
      headers: this.getAuthHeaders()
    });
  }

  createProduct(product: CreateProductDto, image: File | null): Observable<ApiResponse<Product>> {
    const body = new FormData();
    body.append('name', product.name);
    body.append('price', String(product.price));
    body.append('stock', String(product.stock));
    body.append('category', product.category);
    if (product.description) body.append('description', product.description);
    if (product.code) body.append('code', product.code);
    if (image) body.append('image', image);

    return this.http.post<ApiResponse<Product>>(this.baseUrl, body, {
      headers: new HttpHeaders({Authorization: `Bearer ${this.storage.getItem('token')}`})
    });
  }
}
