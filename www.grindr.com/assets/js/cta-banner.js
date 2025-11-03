var counter = 0;
var valueAddBlock = document.getElementById("value_add_block"),
  valueStrings = Array.from(valueAddBlock.getElementsByTagName("span")),
  blockLength = valueStrings.reduce((a, b) =>
    a.innerHTML.length > b.innerHTML.length ? a : b
  ).innerHTML.length;
valueAddBlock.style.width = blockLength / 2 + "em";

// This fires `cycleValueProps` immediately on load, then fires it every 3 seconds in the interval
setInterval(function cycleValueProps() {
  const els = valueStrings.map((el) => {
    el.classList.remove("exiting");
    return el;
  });

  counter = counter === els.length ? 0 : counter;

  const prev = counter === 0 ? els.length - 1 : counter - 1;

  els[counter].classList.add("entering");
  els[prev].classList.remove("entering");
  els[prev].classList.add("exiting");

  counter++;

  return cycleValueProps;
}(), 3000);
