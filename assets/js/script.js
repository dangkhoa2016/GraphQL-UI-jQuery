((App) => {
  const fragmentCache = {};

  const LoadFile = async function (file) {
    if (fragmentCache[file.path]) {
      file.content = fragmentCache[file.path];
      return file;
    }
    try {
      const response = await fetch(file.path);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const text = await response.text();
      fragmentCache[file.path] = text;
      file.content = text;
    } catch (error) {
      console.error(`Error loading file: ${file.path}`, error);
      file.content = '';
    }
    return file;
  };

  function InitOther() {
    ActiveMenu();

    if (typeof Handlebars !== 'undefined' && typeof moment !== 'undefined') {
      Handlebars.registerHelper('formatTime', function (date, format) {
        var mmnt = moment(parseFloat(date));
        return mmnt.format(format);
      });

      Handlebars.registerHelper('ifCond', function (v1, v2, options) {
        if (v1 === v2) {
          return options.fn(this);
        }
        return options.inverse(this);
      });
    }
  };

  async function ProcessLayout(arr, pageModule, coreModule) {
    const indxLayout = arr.findIndex((elem) => { return elem.name.toLowerCase() === 'layout' });
    if (indxLayout === -1)
      return;

    const layout = arr.splice(indxLayout, 1)[0];

    $('body').find('layout').replaceWith(layout.content);
    $.each(arr, function (indx, elm) {
      $('body').find(elm.name).replaceWith(elm.content);
    });

    InitOther();

    if (coreModule && typeof coreModule.InitPage === 'function') {
      // Export core functions to window.App for HTML template access
      App.ShowPost = coreModule.ShowPost;
      App.SetFooterCss = coreModule.SetFooterCss;
      
      coreModule.InitPage(arr, pageModule);
    }
  };

  function ActiveMenu() {
    var page = location.pathname;
    if (page.length < 2)
      page = '/index';
    $('#navigation a[href="' + page + '"], #navigation a[href="' + page + '.html"]').addClass('active');
  };

  window.addEventListener('resize', () => {
    ActiveMenu();
    if (App.SetFooterCss) App.SetFooterCss();
  });

  async function LoadContent(files, pageModule, coreModule) {
    try {
      const arr = await Promise.all(files.map(async file => await LoadFile(file)));
      await ProcessLayout(arr, pageModule, coreModule);
    } catch (err) {
      console.error('Error load files', err);
      alert('Failed to load some page components. Please refresh.');
    };
  };

  async function Main() {
    const layout = document.querySelector('layout');
    if (!layout)
      return;

    let content_to_load = layout.getAttribute('data-page');
    if (!content_to_load) {
      if (location.pathname.length > 1) {
        const seg = location.pathname.split('/');
        content_to_load = seg[seg.length - 1];
      } else
        content_to_load = 'index';
      content_to_load = content_to_load.toLowerCase().replace('.html', '');
    }

    // Dynamic ESM imports
    let pageModule = null;
    try {
      pageModule = await import(`./${content_to_load}.js`);
    } catch (e) {
      console.warn(`No script module found for ${content_to_load}`);
    }

    let coreModule = null;
    const is_blog_page = content_to_load.toLowerCase().startsWith('blogs_');
    if (is_blog_page) {
      coreModule = await import('./blog_core.js');
    }

    $(document).on('submit', 'form', function (e) {
      e.preventDefault();
    });

    let files = [{ path: '/parts/layout.html', name: 'layout' }, { path: '/parts/config.html', name: 'config' },
    { path: '/parts/header.html', name: 'header' }, { path: '/parts/modals.html', name: 'modals' }];
    files.push({ path: `/content/${content_to_load}.html`, name: 'content' });

    if (coreModule && coreModule.addition_file) {
      files = files.concat(coreModule.addition_file);
    }

    await LoadContent(files, pageModule, coreModule);
  };

  // Helper to load non-ESM scripts if needed
  const loadJs = function (file) {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = file;
      script.async = false;
      script.onload = () => resolve();
      script.onerror = (err) => {
        console.error(`Error loading js: ${file}`, err);
        resolve();
      };
      document.head.appendChild(script);
    });
  };

  // Entry point
  (async () => {
    // We still load libs via standard script injection for now 
    // until we add a bundler or find full ESM versions for all.
    const libs = [
      'npm/jquery@3.6.3',
      'npm/moment@2.29.4',
      'npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js',
      'npm/handlebars@4.7.7/dist/handlebars.min.js',
      'npm/@fortawesome/fontawesome-free@5.15.4/js/all.min.js'
    ];
    await loadJs(`https://cdn.jsdelivr.net/combine/${libs.join(',')}`);
    await loadJs('https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.7.0/highlight.min.js');

    // Load theme switcher (it's an ESM now)
    import('./demo/style-switcher.js');

    await Main();
  })();

})(window.App = window.App || {});
