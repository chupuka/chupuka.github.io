const paths = {
  star: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6z"/>',
  arrowUpRight: '<path d="M7 17L17 7M8 7h9v9"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>'
};

export function icon(name, className = "") {
  const body = paths[name] ?? "";
  const classes = className ? `icon ${className}` : "icon";
  return `<svg class="${classes}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}