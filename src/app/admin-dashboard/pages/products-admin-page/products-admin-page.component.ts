import { Component, inject, signal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { ProductTableComponent } from '@products/components/product-table/product-table.component';
import { Product, ProductsResponse } from '@products/interfaces/product.interface';
import { ProductsService } from '@products/services/products.service';
import { combineLatest, map, switchMap } from 'rxjs';
import { PaginationComponent } from "@shared/components/pagination/pagination.component";


@Component({
  selector: 'products-admin-page',
  imports: [ProductTableComponent, PaginationComponent, RouterLink],
  templateUrl: './products-admin-page.component.html',
})
export class ProductsAdminPageComponent {

  private productsService = inject(ProductsService);
  activatedRoute = inject(ActivatedRoute);
  authService = inject(AuthService);

  productsPerPage = signal(10)

  currentPage = toSignal(
    this.activatedRoute.queryParamMap.pipe(
      map(params => +params.get('page')! || 1),
      map(page => (isNaN(page) ? 1 : page))
    ),
    { initialValue: 1 }
  );

  productsResource = rxResource<ProductsResponse, {}>({
    stream: () =>
    this.activatedRoute.queryParamMap.pipe(
      map(params => +params.get('page')! || 1),
      map(page => (isNaN(page) ? 1 : page)),
      switchMap(page =>
        this.productsService.getProducts({
          offset: (page - 1) * 9,
          limit: this.productsPerPage()
        })
      )
    )
  });



 }
