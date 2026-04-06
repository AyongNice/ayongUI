export declare class AyongButtonElement extends HTMLElement {
  static get observedAttributes(): string[];
  constructor();
  connectedCallback(): void;
  attributeChangedCallback(): void;
  disconnectedCallback(): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'ayong-button': AyongButtonElement;
  }
}

declare const AyongButtonElement: {
  prototype: AyongButtonElement;
  new (): AyongButtonElement;
};

export default AyongButtonElement;
