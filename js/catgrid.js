/* catgrid.js — group expand / collapse */

(function () {
  'use strict';

  var groups = document.querySelectorAll('.m-works-group');
  if (!groups.length) return;

  Array.prototype.forEach.call(groups, function (group) {
    var btn = group.querySelector('.m-cat-toggle');
    if (!btn) return;

    var label = btn.firstChild;
    var expandedText = null;
    var collapsedText = label && label.nodeType === 3 ? label.nodeValue.trim() : '';

    btn.addEventListener('click', function () {
      var open = group.classList.toggle('is-expanded');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');

      if (label && label.nodeType === 3) {
        if (expandedText === null) {
          collapsedText = collapsedText || '展开更多';
          expandedText = collapsedText.replace(/^展开.*$/, '收起');
          if (expandedText === collapsedText) expandedText = '收起';
        }
        label.nodeValue = open ? (expandedText + ' ') : (collapsedText + ' ');
      }
    });
  });
})();
