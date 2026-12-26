---
uuid: "0fdbfdfe-4188-45a6-8f79-69e0f66b3877"
title: Using PostgreSQL Arrays in a Hasura Mutation
published: false
description: Until Hasura supports PostgreSQL arrays as a first class citizen, it is not straightforward to use such an array in a GraphQL mutation.
content_tags: [PostgreSQL, Hasura, quick-tip, dev]
date: 2021-02-17
modified: 2026-12-26T17:56:52Z
cover_image: "/assets/2021-02-hasura-array.png"
---

```js
const myArray = ["Alice", "Bob"];

const query = gql`
mutation ($array: _text!)) {
  update_array(_set: {array: $array}, where: {...}) {
    returning {
      array
    }
  }
}`;

const variables = {
  array: JSON.stringify(myArray).replace(/^\[/, "{").replace(/\]$/, "}"),
};
```
