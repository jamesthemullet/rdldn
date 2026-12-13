const GET_LATEST_POSTS = `
  query GetLatestPosts($first: Int!) {
    posts(first: $first, where: { orderby: { field: DATE, order: DESC } }) {
      nodes {
        title
        slug
        date
        excerpt
      }
    }
  }
`;

export default GET_LATEST_POSTS;
