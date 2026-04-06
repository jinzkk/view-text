let container = null;
let routes = {};

export function registerRoute(pattern, handler) {
  routes[pattern] = handler;
}

export function navigate(hash) {
  window.location.hash = hash;
}

function matchRoute(hash) {
  const path = hash.replace('#', '') || '/';

  for (const [pattern, handler] of Object.entries(routes)) {
    const paramNames = [];
    const regexStr = pattern.replace(/:(\w+)/g, (_, name) => {
      paramNames.push(name);
      return '([^/]+)';
    });
    const match = path.match(new RegExp(`^${regexStr}$`));
    if (match) {
      const params = {};
      paramNames.forEach((name, i) => {
        params[name] = decodeURIComponent(match[i + 1]);
      });
      return { handler, params };
    }
  }
  return null;
}

function handleRouteChange() {
  const hash = window.location.hash || '#/';
  const result = matchRoute(hash);
  if (result) {
    container.innerHTML = '';
    result.handler(container, result.params);
  } else {
    navigate('/');
  }
}

export function init(el) {
  container = el;
  window.addEventListener('hashchange', handleRouteChange);
  handleRouteChange();
}
