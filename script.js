/* Add checkbox to every checkable element

The element will get a checkbox
- The element must have an ID and be .checkable
- Checkbox's ID is "check-" + ID
- Checkbox is wrapped in label; stylesheet will replace the checkbox's style
- Checkbox has class .header-check, has same style as .anchor
*/
function addCheckbox(el) {
    var checkboxName = "check-" + el.id;
    
    var elCheckedLabel = document.createElement("label");
    elCheckedLabel.setAttribute("class", "header-check");
    
    var elCheckedInput = document.createElement("input");
    elCheckedInput.setAttribute("type", "checkbox");
    elCheckedInput.setAttribute("class", "remember-checkbox");
    elCheckedInput.id = checkboxName;
    
    elCheckedLabel.appendChild(elCheckedInput);
    el.insertAdjacentElement("afterbegin", elCheckedLabel);
}



/* Attach anchor links to an element

The element will get a "top" link (pointing to topDestination) and a "chain/self" link pointing to itself

Chain/self:
- Element must have ID, and must *not* be .no-self-link, to get a link

Top:
- topDestination is the first in this list:
  1. If page defines topDestination itself (by <script>topDestination = "...";</script> on the page), use that target
  2. If #toc exists, use #toc
  3. Else, go to top of document (empty fragment leads there, HTML Standard 7.4.6.4)
- Element must have ID not matching topDestination, and must *not* be .no-top-link, to get a link

Notes:
- Event listener (bottom of this script) waits for page to load, then computes topDestination and generates links
- The generated links are part of the headers, inserted before the header text
- The generated links are .anchor, stylesheet should give a margin-right
- In logic.html, headings also get checkboxes (to mark what has been solved)
  The script for that is in logic.html itself, and is executed before this
  (If I want the checkboxes to be used more generally, I should be able to move it here)
*/
function addAnchors(el) {
    var newText = "";
    
    // Order is swapped because the first insert ends up being the right-most
    
    /* Chain/self */
    if (el.id && !el.classList.contains("no-self-link")) {
        var elChain = document.createElement("a");
        elChain.setAttribute("href", "#" + el.id);
        elChain.setAttribute("class", "anchor");
        elChain.innerHTML = "&#x1F517;";
        el.insertAdjacentElement("afterbegin", elChain);
    }
    
    /* Top */
    if ((el.id == "" || el.id != topDestination) && !el.classList.contains("no-top-link")) {
        var elTop = document.createElement("a");
        elTop.setAttribute("href", "#" + topDestination);
        elTop.setAttribute("class", "anchor");
        elTop.innerHTML = "&#x1F51D;";
        el.insertAdjacentElement("afterbegin", elTop);
    }
}
var topDestination = "";



/* Remember checkbox/details state

Checkbox:
- Applies to elements with .remember-checkbox
- Stores state in localStorage as "check-" + ID
- The ID must be unique globally over the entire website

Details:
- Applies to elements with .remember-details
- Stores state in localStorage as "details-" + ID
- The ID must be unique globally over the entire website
*/
function checkboxStorageName(el) {
    return (el.id.startsWith("check-")) ? el.id : "check-" + el.id;
}
function rememberCheckbox(e) {
    const el = e.target;
    if (el.checked) {
        localStorage.setItem(checkboxStorageName(el), "yes");
    } else {
        localStorage.removeItem(checkboxStorageName(el));
    }
}

function detailsStorageName(el) {
    return (el.id.startsWith("opened-")) ? el.id : "opened-" + el.id;
}
function rememberDetails(e) {
    const el = e.target;
    if (el.open) {
        localStorage.setItem(detailsStorageName(el), "yes");
    } else {
        localStorage.removeItem(detailsStorageName(el));
    }
}



/* Wait until the page is loaded, then do the following:
- Add checkboxes to every .checkable
  - (must do this before anchors due to ordering anchor links)
- Add anchors to every h2, h3
  - h1 is only #title
  - h4 is usually too small to want its own link
- Every checkbox/details that want to be remembered *and have ID*:
  - Load its state
  - Attach listener to the toggle
- Hide .no-js content and show .yes-js content
*/
document.addEventListener("DOMContentLoaded", () => {
    for (el of document.querySelectorAll(".checkable")) {
        addCheckbox(el);
    }
    for (el of document.querySelectorAll("h2, h3")) {
        if (topDestination == "" && document.getElementById("toc")) {
            topDestination = "toc";
        }
        addAnchors(el);
    }
    for (el of document.querySelectorAll("[id].remember-checkbox")) {
        if (localStorage.getItem(checkboxStorageName(el))) {el.setAttribute("checked", "");}
        el.addEventListener("change", rememberCheckbox);
    }
    for (el of document.querySelectorAll("[id].remember-details")) {
        if (localStorage.getItem(detailsStorageName(el))) {el.setAttribute("open", "");}
        el.addEventListener("toggle", rememberDetails);
    }
    for (el of document.querySelectorAll(".no-js")) {
        el.style.display = "none";
    }
    for (el of document.querySelectorAll(".yes-js")) {
        el.style.display = "block";
    }
});
