// Debug utility to find elements causing horizontal overflow
export const findOverflowElements = () => {
  const allElements = document.querySelectorAll('*');
  const overflowElements = [];
  
  allElements.forEach(el => {
    const rect = el.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    
    if (rect.right > viewportWidth) {
      overflowElements.push({
        element: el,
        tagName: el.tagName,
        className: el.className,
        id: el.id,
        rightPosition: rect.right,
        overflow: rect.right - viewportWidth
      });
    }
  });
  
  // Sort by overflow amount (descending)
  overflowElements.sort((a, b) => b.overflow - a.overflow);
  
  console.log('Elements causing horizontal overflow:', overflowElements);
  
  // Highlight the worst offenders
  overflowElements.slice(0, 5).forEach(item => {
    item.element.style.outline = '3px solid red';
    item.element.style.outlineOffset = '-3px';
  });
  
  return overflowElements;
};

// Remove debug highlights
export const clearOverflowHighlights = () => {
  const allElements = document.querySelectorAll('*');
  allElements.forEach(el => {
    el.style.outline = '';
    el.style.outlineOffset = '';
  });
};

// Auto-run debug on window resize
if (typeof window !== 'undefined') {
  window.debugOverflow = findOverflowElements;
  window.clearOverflowHighlights = clearOverflowHighlights;
}