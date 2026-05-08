((App) => {
  const mainHost = App.Config?.endpoints?.repl || '';

  const queryList = `
query {
  posts {
    id,photo,title,summary,updatedAt,createdAt
  }
}
`;

  const queryDetail = `
query Get_Post($id: ID!) {
  getPost(id: $id) {
    id,photo,title,summary,content,updatedAt,createdAt
  }
}
`;

  let cur_page = 1;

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

      const response = await fetch(mainHost, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryList })
      });
      if (!response.ok) throw new Error('Network response was not ok');
      const res = await response.json();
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
      const response = await fetch(mainHost, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryDetail, variables: { id } })
      });
      if (!response.ok) throw new Error('Network response was not ok');
      const res = await response.json();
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
