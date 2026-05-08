((App) => {
  const Queries = {
    graphcms: {
      list: `
        query Get_Posts($first: Int, $skip: Int) {
          posts(first: $first, skip: $skip, where: {state: "active"}) {
            id,photo,title,summary,comments{id}
            updatedAt,createdAt
            author {id,name,email}
          }
        }
      `,
      detail: `
        query Get_Post($id: ID!) {
          post(where: {id: $id}) {
            id,photo,title,summary,content{text},comments{id}
            updatedAt,createdAt
            author {id,name,email}
          }
        }
      `
    },
    repl: {
      list: `
        query {
          posts {
            id,photo,title,summary,updatedAt,createdAt
          }
        }
      `,
      detail: `
        query Get_Post($id: ID!) {
          getPost(id: $id) {
            id,photo,title,summary,content,updatedAt,createdAt
          }
        }
      `
    }
  };

  App.Fetch = async function (provider, type, variables = {}) {
    const endpoint = App.Config?.endpoints?.[provider];
    const query = Queries[provider]?.[type];

    if (!endpoint || !query) {
      throw new Error(`Invalid provider (${provider}) or query type (${type})`);
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables })
    });

    if (!response.ok) {
      throw new Error(`Network response was not ok: ${response.statusText}`);
    }

    return await response.json();
  };

})(window.App = window.App || {});
