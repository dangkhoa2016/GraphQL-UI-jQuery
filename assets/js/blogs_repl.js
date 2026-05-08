((App) => {
  async function ShowLoader() {
    try {
      const response = await fetch('/parts/skeleton_loader.html');
      const html = await response.text();
      $('#blogs-list').html(html);
      if (typeof App.SetFooterCss === 'function')
        App.SetFooterCss();
    } catch (e) {
      $('#blogs-list').html('<b>Loading...</b>');
    }
  }

  App.LoadList = async function (page_index, callback) {
    const loaderPromise = ShowLoader();

    try {
      await loaderPromise;

      const res = await App.Fetch('repl', 'list');

      if (typeof callback === 'function') {
        var arr = res && res.data && res.data.posts;
        callback(arr || []);
      }
    } catch (err) {
      console.error('Error fetching list:', err);
      alert('Could not fetch blog posts. Please check your connection.');
      if (typeof callback === 'function')
        callback([]);
    }
  };

  App.BindLoadPaging = function (callback) {
    // Repl API doesn't seem to support paging in the current query
  };

  App.LoadPost = async function (id, callback) {
    try {
      const res = await App.Fetch('repl', 'detail', { id });
      if (typeof callback === 'function') {
        var post = res && res.data && res.data.getPost;
        callback(post);
      }
    } catch (err) {
      console.error('Error fetching post:', err);
      alert('Could not load the full post content.');
      if (typeof callback === 'function')
        callback(null);
    }
  };
})(window.App = window.App || {});
