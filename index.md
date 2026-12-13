---
layout: home
---

### Present

- Software engineer at [Arctic Wolf](https://arcticwolf.com/), working on Aurora Vulnerability Management (AVM).

### Past

- Software engineer at [Akamai](https://www.akamai.com/), worked on Enterprise Application Access (EAA).

### Currently reading

{% assign now = site.data.books | first -%}
{% for book in now.reading -%}
- [*{{ book.title | split: ':' | first }}*]({{ book.url }}) by {{ book.author }}
{% endfor %}

### Contact

- Email: [{{ site.links.email }}](mailto:{{ site.links.email }})
- LinkedIn: [harsha-reddy](https://www.linkedin.com/in/harsha-reddy-0852401bb/)
