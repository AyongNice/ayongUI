// 简单的防抖函数
function debounce(func: Function, delay: number) {
  let timeoutId: any;
  return function (...args: any[]) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(null, args), delay);
  };
}

// CSS 样式字符串（基于 less 文件转换）
const buttonStyles = `
.ayong-button {
  font-size: 14px;
  border-radius: 5px;
  padding: 5px 17px;
  border: 1px solid #dcdfe6;
  color: #747679;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: none;
  outline: none !important;
  margin: 0;
  cursor: pointer;
  transition: all 0.5s;
}

.ayong-button-icon {
  fill: #747679 !important;
  margin-right: 8px;
}

.ayong-button-icon-white {
  fill: #fff !important;
  margin-right: 8px;
}

.ayong-button:hover:not(.ayong-button-disabled) {
  opacity: 0.9;
}

.ayong-button:active:not(.ayong-button-disabled) {
  filter: brightness(1.1);
}

.ayong-button-disabled {
  cursor: not-allowed;
  filter: brightness(0.9);
  color: #dcdfe6 !important;
}

.ayong-button-primary {
  color: #fff;
  border: 1px solid #8aabec;
  background: #8aabec;
}

.ayong-button-dashed {
  border: 1px dashed #8aabec;
  color: #8aabec;
  background: none;
}

.ayong-button-text {
  border: 0;
  color: #8aabec;
}

.ayong-button-error {
  color: #fff;
  border: 1px solid #ff4d4f;
  background: #ff4d4f;
}

.ayong-button-warn {
  color: #fff;
  border: 1px solid #d6af0c;
  background: #d6af0c;
}

.ayong-button-safe {
  color: #fff;
  border: 1px solid #8e8e8e;
  background: #8e8e8e;
}

.ayong-button-small {
  font-size: 12px;
  padding: 3px 5px;
}

.ayong-button-large {
  padding: 10px 25px;
  font-size: 17px;
}

.ayong-button-circle {
  padding: 10px 10px;
  border-radius: 50%;
}

.ayong-button-strong {
  border-radius: 0;
}

.ayong-button-round {
  border-radius: 999px;
}

.ayong-button-loading {
  opacity: 0.7;
}
`;

const parseStyleAttribute = (styleAttr: string | null): Record<string, string> => {
  if (!styleAttr) {
    return {};
  }

  return styleAttr.split(';').reduce<Record<string, string>>((acc, pair) => {
    const [key, value] = pair.split(':');
    if (!key || !value) {
      return acc;
    }

    const camelKey = key
      .trim()
      .replace(/-([a-z])/g, (_, char) => char.toUpperCase());
    acc[camelKey] = value.trim();
    return acc;
  }, {});
};

const parseBooleanAttribute = (value: string | null): boolean => {
  return value !== null && value !== 'false';
};

const parseNumberAttribute = (value: string | null, fallback = 0): number => {
  if (!value) {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const getPropsFromAttributes = (element: any) => ({
  style: element._style || parseStyleAttribute(element.getAttribute('style')),
  type: element._type || element.getAttribute('type') || 'default',
  size: element._size || element.getAttribute('size') || 'default',
  shape: element._shape || element.getAttribute('shape') || 'default',
  href: element._href || element.getAttribute('href') || '',
  htmlType: element._htmlType || element.getAttribute('html-type') || 'button',
  className: element.className || element.getAttribute('class-name') || element.getAttribute('class') || '',
  disabled: element.disabled || parseBooleanAttribute(element.getAttribute('disabled')),
  text: element._text || element.getAttribute('text') || '',
  time:
    typeof element._time === 'number'
      ? element._time
      : parseNumberAttribute(element.getAttribute('time'), 0),
  loading:
    typeof element._loading === 'boolean'
      ? element._loading
      : parseBooleanAttribute(element.getAttribute('loading')),
});

const createLoadingIcon = (): SVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.innerHTML = '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>';
  return svg;
};

class AyongButtonElement extends HTMLElement {
  private buttonElement: HTMLButtonElement;
  private shadow: ShadowRoot;
  private debouncedClick: Function | null = null;
  private _type?: string;
  private _size?: string;
  private _shape?: string;
  private _href?: string;
  private _htmlType?: string;
  private _text?: string;
  private _time?: number;
  private _loading?: boolean;
  private _onClick?: Function | null = null;

  static get observedAttributes() {
    return [
      'style',
      'type',
      'size',
      'shape',
      'href',
      'html-type',
      'class-name',
      'disabled',
      'text',
      'time',
      'loading',
    ];
  }

  get onClick() {
    return this._onClick;
  }

  set onClick(fn: Function | null) {
    this._onClick = fn;
  }

  get type() {
    return this._type || this.getAttribute('type') || 'default';
  }

  set type(value: string) {
    this._type = value;
    this.render();
  }

  get size() {
    return this._size || this.getAttribute('size') || 'default';
  }

  set size(value: string) {
    this._size = value;
    this.render();
  }

  get shape() {
    return this._shape || this.getAttribute('shape') || 'default';
  }

  set shape(value: string) {
    this._shape = value;
    this.render();
  }

  get href() {
    return this._href || this.getAttribute('href') || '';
  }

  set href(value: string) {
    this._href = value;
    this.render();
  }

  get htmlType() {
    return this._htmlType || this.getAttribute('html-type') || 'button';
  }

  set htmlType(value: string) {
    this._htmlType = value;
    this.render();
  }

  get text() {
    return this._text || this.getAttribute('text') || '';
  }

  set text(value: string) {
    this._text = value;
    this.render();
  }

  get time() {
    return typeof this._time === 'number' ? this._time : parseNumberAttribute(this.getAttribute('time'), 0);
  }

  set time(value: number) {
    this._time = value;
    this.render();
  }

  get loading() {
    return typeof this._loading === 'boolean'
      ? this._loading
      : parseBooleanAttribute(this.getAttribute('loading'));
  }

  set loading(value: boolean) {
    this._loading = value;
    this.render();
  }

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });

    // 创建样式元素
    const style = document.createElement('style');
    style.textContent = buttonStyles;
    this.shadow.appendChild(style);

    // 创建按钮元素
    this.buttonElement = document.createElement('button');
    this.buttonElement.className = 'ayong-button';
    this.shadow.appendChild(this.buttonElement);

    this.buttonElement.addEventListener('click', this.handleClick.bind(this));
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  private handleClick() {
    const props = getPropsFromAttributes(this);
    if (props.disabled) return;

    const clickHandler = () => {
      if (props.href) {
        window.open(props.href);
      }
      this.dispatchEvent(new Event('click', { bubbles: true, composed: true }));
    };

    if (props.time > 0) {
      if (!this.debouncedClick) {
        this.debouncedClick = debounce(clickHandler, props.time);
      }
      this.debouncedClick();
    } else {
      clickHandler();
    }
  }

  private render() {
    const props = getPropsFromAttributes(this);

    // 设置类名
    const classes = ['ayong-button'];
    if (props.type && props.type !== 'default') {
      classes.push(`ayong-button-${props.type}`);
    }
    if (props.size && props.size !== 'default') {
      classes.push(`ayong-button-${props.size}`);
    }
    if (props.shape && props.shape !== 'default') {
      classes.push(`ayong-button-${props.shape}`);
    }
    if (props.disabled) {
      classes.push('ayong-button-disabled');
    }
    if (props.loading) {
      classes.push('ayong-button-loading');
    }
    if (props.className) {
      classes.push(props.className);
    }

    this.buttonElement.className = classes.join(' ');
    this.buttonElement.disabled = props.disabled;
    this.buttonElement.type = props.htmlType as 'button' | 'submit' | 'reset';

    // 设置样式
    Object.assign(this.buttonElement.style, props.style);

    // 清除内容
    this.buttonElement.innerHTML = '';

    // 添加加载图标
    if (props.loading) {
      const loadingIcon = createLoadingIcon();
      loadingIcon.classList.add('ayong-button-icon');
      this.buttonElement.appendChild(loadingIcon);
    }

    // 添加文本内容
    const textNode = document.createTextNode(props.text || this.textContent || '');
    this.buttonElement.appendChild(textNode);
  }
}

const COMP_TAG_NAME = 'ayong-button';

// 注册自定义元素
if (typeof window !== 'undefined' && !window.customElements.get(COMP_TAG_NAME)) {
  window.customElements.define(COMP_TAG_NAME, AyongButtonElement);
}

// 为了向后兼容，提供一个简单的导出
export default AyongButtonElement;
