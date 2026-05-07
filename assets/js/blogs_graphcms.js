const mainHost = window.AppConfig ? window.AppConfig.apiEndpoint : 'https://api-eu-central-1.graphcms.com/v2/ckhjzb03d2j4h01yx8ufd2es0/master';

const queryList = `
query Get_Posts($first: Int, $skip: Int) {
  posts(first: $first, skip: $skip, where: {state: "active"}) {
    id,photo,title,summary,comments{id}
    updatedAt,createdAt
    author {id,name,email}
  }
}
`;

const queryDetail = `
query Get_Post($id: ID!) {
  post(where: {id: $id}) {
    id,photo,title,summary,content{text},comments{id}
    updatedAt,createdAt
    author {id,name,email}
  }
}
`;

let cur_page = 1;
const page_size = 5;

window.LoadList = async function(page_index, callback) {
    const skeleton = `
        <div class="item mb-5">
            <div class="media">
                <div class="skeleton skeleton-image mr-3" style="width: 100px; height: 100px;"></div>
                <div class="media-body">
                    <h3 class="title mb-1 skeleton skeleton-title"></h3>
                    <div class="meta mb-1 skeleton skeleton-text" style="width: 50%;"></div>
                    <div class="intro skeleton skeleton-text" style="width: 90%;"></div>
                    <div class="intro skeleton skeleton-text" style="width: 80%;"></div>
                </div>
            </div>
        </div>
    `.repeat(3);
    $('#blogs-list').html(skeleton);

    page_index = page_index || 1;
    if (page_index < 1)
        page_index = 1;
    const skip = (page_index - 1) * page_size;

    try {
        const response = await fetch(mainHost, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: queryList, variables: { 'first': page_size, skip } })
        });
        const res = await response.json();
        if (typeof callback === 'function') {
            var arr = res && res.data && res.data.posts;
            if (arr && arr.length > 0)
                cur_page = page_index;

            callback(arr);
        }
    } catch (err) {
        console.error('Error loading list:', err);
        $('#blogs-list').html('<div class="alert alert-danger">Failed to load blog posts. Please try again later.</div>');
        if (typeof callback === 'function')
            callback([]);
    }
};

window.BindLoadPaging = function(callback) {
    $('#lnk-next').click(function (e) {
        e.preventDefault();

        LoadList(cur_page + 1, callback);
    });

    $('#lnk-prev').click(function (e) {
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
        const res = await response.json();
        if (typeof callback === 'function') {
            var post = res && res.data && res.data.post;
            callback(post);
        }
    } catch (err) {
        console.error('Error loading post:', err);
        if (typeof callback === 'function')
            callback(null);
    }
};
