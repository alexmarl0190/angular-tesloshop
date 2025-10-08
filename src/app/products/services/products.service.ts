import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '@auth/interfaces/user.interface';
import { Gender, Product, ProductsResponse } from '@products/interfaces/product.interface';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

const baseUrl = environment.baseUrl;

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

const empyProduct: Product ={
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Kid,
  tags: [],
  images: [],
  user: {} as User
}

@Injectable({
  providedIn: 'root'
})
export class ProductsService {

  private http = inject(HttpClient);
  private productsCache = new Map<string, ProductsResponse>();

  getProducts(options: Options): Observable<ProductsResponse>{

    const {limit = 9, offset = 0, gender = ''} = options;

    const key = `${limit}-${offset}-${gender}`;
    if (this.productsCache.has(key)!) {
      return of(this.productsCache.get(key)!);
    }

    return this.http
    .get<ProductsResponse>(`${baseUrl}/products`,{
      params: {
        limit: limit,
        offset: offset,
        gender: gender,
      }
    })
    .pipe(
      // tap((resp) => console.log(resp)),
      tap((resp) => this.productsCache.set(key, resp))
    );
  }

  private productCache = new Map<string, Product>();


  getProductByIdSlug(idSlug: string): Observable<Product>{

    const key = `${idSlug}`;
    if (this.productCache.has(key)!) {
      return of(this.productCache.get(key)!);
    }

    return this.http
    .get<Product>(`${baseUrl}/products/${idSlug}`)
    .pipe(
      // tap((resp) => console.log(resp)),
      tap((resp) => this.productCache.set(key, resp))
    );
  }

  getProductById(id: string): Observable<Product>{
    if (id === 'new') {
      return of(empyProduct);
    }

    const key = `${id}`;
    if (this.productCache.has(key)!) {
      return of(this.productCache.get(key)!);
    }

    return this.http
    .get<Product>(`${baseUrl}/products/${id}`)
    .pipe(
      tap((resp) => this.productCache.set(key, resp))
    );
  }

  updateProduct(id: string, productLike: Partial<Product>, imageFileList?: FileList):Observable<Product>{

    const currentImages = productLike.images ?? [];

    return this.uploadImages(imageFileList).pipe(
      map((imageNames) => ({
        ...productLike,
        images: [...currentImages, ...imageNames],
      })),
      switchMap((updateProduct) =>
        this.http.patch<Product>(`${baseUrl}/products/${id}`, updateProduct)
      ),
      tap((product) => this.updateProductCache(product))
    )

  }

  updateProductCache(product: Product){
    const productId = product.id;

    this.productCache.set(productId, product);

    this.productsCache.forEach((productResponse) =>{
      productResponse.products = productResponse.products.map(
        (currentProduct) => {
          return currentProduct.id === productId ? product : currentProduct;
        }
      );
    });
  }

   createProduct(productLike: Partial<Product>, imageFileList?: FileList): Observable<Product> {
    return this.http.post<Product>(`${baseUrl}/products`, productLike)
      .pipe(
        tap((product) => this.updateProductCache(product))
      );
  }

  uploadImages(images?: FileList): Observable<string[]>{
    if(!images) return of([]);

    const uploadObservables = Array.from(images).map((imageFile) => this.uploadImage(imageFile));

    return forkJoin(uploadObservables);
  }

  uploadImage(imageFile: File): Observable<string>{
    const formData = new FormData();
    formData.append('file', imageFile);

    return this.http
    .post<{fileName: string}>(`${baseUrl}/files/product`,formData)
    .pipe(map((resp) => resp.fileName));

  }

}
