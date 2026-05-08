((App) => {
  let cur_page = 1;
  const page_size = App.Config?.settings?.pageSize || 5;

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

    page_index = page_index || 1;
    if (page_index < 1)
      page_index = 1;
    const skip = (page_index - 1) * page_size;

    try {
      await loaderPromise;

      const res = await App.Fetch('graphcms', 'list', { 'first': page_size, skip });

      if (typeof callback === 'function') {
        var arr = res && res.data && res.data.posts;
        if (arr && arr.length > 0)
          cur_page = page_index;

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
    $('#lnk-next').off('click').on('click', function (e) {
      e.preventDefault();
      App.LoadList(cur_page + 1, callback);
    });

    $('#lnk-prev').off('click').on('click', function (e) {
      e.preventDefault();
      if (cur_page > 1)
        App.LoadList(cur_page - 1, callback);
    });
  };

  App.LoadPost = async function (id, callback) {
    try {
      const res = await App.Fetch('graphcms', 'detail', { id });
      if (typeof callback === 'function') {
        var post = res && res.data && res.data.post;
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
