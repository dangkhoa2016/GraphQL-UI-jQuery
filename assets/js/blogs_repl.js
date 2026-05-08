const mainHost = window.AppConfig?.endpoints?.repl || 'https://graphql-sqlite3-server.khoa2016.repl.co/graphql';

const queryList = `
query Get_Posts($page_index: Int) {
  posts(page_index: $page_index) { id, title, summary, photo, comments{id}, createdAt, updatedAt, status, user { id, email, name }}
}
`;

const queryDetail = `
query Get_Post($id: ID!) {
  getPost(id: $id) { id, title, summary, content, photo, comments{id}, createdAt, updatedAt, status, user { id, email, name }}
}
`;

let cur_page = 1;

async function ShowLoader() {
    try {
        const response = await fetch('/parts/skeleton_loader.html');
        const html = await response.text();
        $('#blogs-list').html(html);
    } catch (e) {
        $('#blogs-list').html('<b>Loading...</b>');
    }
}

window.LoadList = async function(page_index, callback) {
    // Start showing loader but don't wait for it before starting the data fetch
    const loaderPromise = ShowLoader();

    page_index = page_index || 1;
    if (page_index < 1)
        page_index = 1;

    try {
        // Ensure loader is showing before we potentially replace it with data
        await loaderPromise;

        const response = await fetch(mainHost, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: queryList, variables: { page_index } })
        });
        if (!response.ok) throw new Error('Network response was not ok');
        const res = await response.json();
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

window.BindLoadPaging = function(callback) {
    $('#lnk-next').off('click').on('click', function (e) {
        e.preventDefault();
        LoadList(cur_page + 1, callback);
    });

    $('#lnk-prev').off('click').on('click', function (e) {
        e.preventDefault();
        if (cur_page > 1)
            LoadList(cur_page - 1, callback);
    });
};

window.LoadPost = async function(id, callback) {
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
