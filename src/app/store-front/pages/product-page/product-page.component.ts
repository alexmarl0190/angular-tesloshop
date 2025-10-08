import { Component, computed, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Product } from '@products/interfaces/product.interface';
import { ProductImagePipe } from '@products/pipes/product-image.pipe';
import { ProductsService } from '@products/services/products.service';
import { ProductCarouselComponent } from "@products/components/product-carousel/product-carousel.component";

@Component({
  selector: 'app-product-page',
  imports: [ ProductCarouselComponent],
  templateUrl: './product-page.component.html',
})
export class ProductPageComponent {
  private productsService = inject(ProductsService);
  activatedRoute = inject(ActivatedRoute);
  router = inject(Router);

  idSlug = this.activatedRoute.snapshot.params['idSlug']

  productResourse = rxResource<Product, {}>({
    stream: () => this.productsService.getProductByIdSlug(this.idSlug)
  });


}
