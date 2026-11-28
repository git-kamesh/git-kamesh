+++
title = "JavaScript Promises Are Like Ordering Biryani"
description = "A promise is a receipt for something that hasn't arrived yet. Here is how then, catch and finally fit into ordering food, with a small example."
date = "2024-10-28"
lastmod = "2024-10-28"
author = "Kamesh Sethupathi"
tags = ["javascript", "coding"]
+++

JavaScript Promises are a lot like ordering biryani from Zomato.

You place your order, and Zomato gives you a promise: "Your biryani will arrive in 30 minutes." At that point, one of three things can happen:

1. The biryani arrives on time.
2. The delivery guy calls and says it is out of stock.
3. You're still waiting, because the biryani is still cooking.

That is how Promises work. Your app doesn't freeze while it waits. It keeps doing other things and checks on the order when it's ready.

- `.then()` runs when the biryani arrives.
- `.catch()` runs when the order fails.
- `.finally()` runs either way, so you can get back to your work.

Here is a small example.

```javascript
const orderBiryani = new Promise((resolve, reject) => {
  const inStock = Math.random() > 0.2; // sometimes the restaurant runs out

  setTimeout(() => {
    if (inStock) {
      resolve("Biryani arrived");
    } else {
      reject(new Error("Out of stock"));
    }
  }, 1000);
});

orderBiryani
  .then((message) => console.log(message))
  .catch((error) => console.log(error.message))
  .finally(() => console.log("Back to my work"));
```

So the next time you're waiting for that biryani, or for an API call, remember that Promises always deliver... well, most of the time.

{{< include "reachout.md" >}}
