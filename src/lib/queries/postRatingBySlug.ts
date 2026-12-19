const POST_RATING_BY_SLUG_QUERY = (slug: string) => `
  query PostRatingBySlug($id: ID = "${slug}") {
    post(idType: SLUG, id: $id) {
      title
      ratings {
        nodes {
          name
        }
      }
    }
  }
`;

export default POST_RATING_BY_SLUG_QUERY;
