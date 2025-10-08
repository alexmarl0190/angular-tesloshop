import { Component, effect, inject } from '@angular/core';
import { ProductCardComponent } from '@products/components/product-card/product-card.component';
import { ProductsService } from '@products/services/products.service';
import { rxResource, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ProductsResponse } from '@products/interfaces/product.interface';
import { from, map, switchMap } from 'rxjs';
import { PaginationComponent } from "@shared/components/pagination/pagination.component";
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';

@Component({
  selector: 'app-home-page',
  imports: [ProductCardComponent, PaginationComponent],
  templateUrl: './home-page.component.html',
})
export class HomePageComponent {

  private productsService = inject(ProductsService);
  activatedRoute = inject(ActivatedRoute);
  authService = inject(AuthService);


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
        this.productsService.getProducts({ offset: (page - 1) * 9 })
      )
    )
  });



}
