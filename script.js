function getSelectedStylePath() {
  return document.querySelector("#thestyle").href;
}
class StyleSelector {
  constructor(style) {
    const folderName = style.path.replace(/\/.*$/, ""); // Extract folder name (e.g., "foo")
    const fileName = style.path.split("/").pop().replace(".css", ""); // Extract file name without extension (e.g., "style" or "two")
    this.id = `${folderName}--${fileName}`; // Combine folder and file name (e.g., "foo--style")
    this.name = style.name;
    this.path = `styles/${style.path}`;
    this.designer = style.designer;
    this.portfolio = style.portfolio;
    this.portfolioSource = style.portfolioSource;
    this.highlight = style.highlight;
    this.buildElement();
  }

  buildElement() {
    this.li = document.createElement("li");
    const designLink = document.createElement("a");
    designLink.href = `#${this.id}`;
    designLink.className = "design-name";
    designLink.textContent = this.name;
    designLink.addEventListener("click", () => this.applyStyle());
    this.li.append(designLink, " by ");

    if (/^https?:\/\//i.test(this.portfolio)) {
      const authorLink = document.createElement("a");
      authorLink.href = this.portfolio;
      authorLink.target = "_blank";
      authorLink.rel = "noopener noreferrer";
      authorLink.textContent = this.portfolioSource
        ? `${this.designer} (portfolio source)`
        : this.designer;
      this.li.append(authorLink);
    } else {
      this.li.append(this.designer);
    }
  }

  applyStyle() {
    document.querySelector("#thestyle").setAttribute("href", this.path);
    document.querySelector("#csslink").setAttribute("href", this.path);
    updateSelections(false, this);
    setTimeout(
      () => {
        console.log('Scroll up');
        window.scrollTo({ top: 0 });
      },
      10
    );
  }
}
let allSelectors = [];

function getRandomSubarray(arr, size) {
  var shuffled = arr.slice(0),
    i = arr.length,
    temp,
    index;
  while (i--) {
    index = Math.floor((i + 1) * Math.random());
    temp = shuffled[index];
    shuffled[index] = shuffled[i];
    shuffled[i] = temp;
  }
  return shuffled.slice(0, size);
}

function grabSome(bigList) {
  let filteredList = bigList.filter((i) => i.highlight);
  if (filteredList.length >= 5) {
    return getRandomSubarray(filteredList, 5);
  } else {
    return getRandomSubarray(bigList, 5);
  }
}

function updateSelections(includeAll = false, startWith = null) {
  let styleListElement = document.querySelector("#design-selection nav ul");
  styleListElement.innerHTML = "";
  let mySelection = grabSome(allSelectors);
  if (includeAll) {
    mySelection = allSelectors;
  }
  if (startWith) {
    mySelection = [
      startWith,
      ...mySelection.filter((s) => s.id != startWith.id),
    ];
  }
  for (let item of mySelection) {
    item.buildElement();
    styleListElement.appendChild(item.li);
  }
}

function applyStyleForHash() {
  const selected = location.hash.slice(1);
  if (selected === "all") {
    updateSelections(true);
    return;
  }
  const selector = allSelectors.find((style) => style.id === selected)
    || allSelectors.find((style) => style.id.includes(selected));
  if (selector) {
    selector.applyStyle();
  } else {
    updateSelections();
  }
}

function setupInitialList() {
  allSelectors = styles.map((style) => new StyleSelector(style));
  applyStyleForHash();

  document.querySelector(".next a").addEventListener("click", function (event) {
    // Keep URL hash synced to the chosen design, not "#next"
    event.preventDefault();
    let currentIndex = styles.findIndex(
      (style) => getSelectedStylePath().indexOf(style.path) > -1
    );
    let nextIndex = (currentIndex + 1) % styles.length;
    let nextSelector = new StyleSelector(styles[nextIndex]);
    nextSelector.applyStyle();
    // Update hash without firing hashchange (we already applied the style)
    history.replaceState(null, "", `#${nextSelector.id}`);
  });

  document.querySelector(".viewall a").addEventListener("click", function (event) {
    // Show all without polluting the URL with "#all"
    event.preventDefault();
    updateSelections(true);
  });
}

document.addEventListener("DOMContentLoaded", setupInitialList);
window.addEventListener(
  "hashchange",
  function () {
    applyStyleForHash();
  },
  false
)
