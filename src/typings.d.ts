import 'jquery';

declare global {
  interface JQuery {
    slick(options?: any): JQuery;
    slick(method: string, ...args: any[]): JQuery;
  }
}
