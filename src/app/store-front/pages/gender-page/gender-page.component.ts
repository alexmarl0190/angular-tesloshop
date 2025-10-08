import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { from, map, switchMap, tap, throwIfEmpty, combineLatest } from 'rxjs';
import { ProductsResponse } from '@products/interfaces/product.interface';
import { ProductsService } from '@products/services/products.service';
import { ProductCardComponent } from "@products/components/product-card/product-card.component";
import { PaginationComponent } from "@shared/components/pagination/pagination.component";

@Component({
  selector: 'app-gender-page',
  imports: [ProductCardComponent, PaginationComponent],
  templateUrl: './gender-page.component.html',
})
export class GenderPageComponent {

  route = inject(ActivatedRoute);



  private productsService = inject(ProductsService);

  // señal que obtiene el gender de la ruta
  gender = toSignal(
    this.route.params.pipe(map(({ gender }) => gender)),
    { initialValue: '' }
  );

    activatedRoute = inject(ActivatedRoute);

  currentPage = toSignal(
    this.activatedRoute.queryParamMap.pipe(
      map(params => +params.get('page')! || 1),
      map(page => (isNaN(page) ? 1 : page))
    ),
    { initialValue: 1 }
  );

  // recurso que se vuelve a ejecutar cuando cambia gender
  productsResource = rxResource<ProductsResponse, {}>({
    stream: () =>
    combineLatest([
      this.route.params.pipe(
        map(params => params['gender'] ?? ''),
        tap(gender => console.log('Gender:', gender))
      ),
      this.activatedRoute.queryParamMap.pipe(
        map(params => +params.get('page')! || 1),
        map(page => (isNaN(page) ? 1 : page))
      )
    ]).pipe(
      switchMap(([gender, page]) =>
        this.productsService.getProducts({
          gender,
          offset: (page - 1) * 9
        })
      )
    )
  });
}
