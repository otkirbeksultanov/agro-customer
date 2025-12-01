import {Directive, Input, OnChanges, SimpleChanges, TemplateRef, ViewContainerRef} from '@angular/core';
import {PolicyService} from "../../core/services/policy.service";

@Directive({
  selector: '[can]'
})
export class CanDirective implements OnChanges {
  @Input('can') policyName!: string;
  @Input('canCanContext') context: any;

  constructor(
      private tpl: TemplateRef<any>,
      private vcr: ViewContainerRef,
      private policy: PolicyService
  ) {}

  async ngOnChanges(changes: SimpleChanges) {
    if (this.context) {
      const can = await this.policy.can(this.policyName, this.context);
      if (can) this.vcr.createEmbeddedView(this.tpl);
      else this.vcr.clear();
    }
  }
}
