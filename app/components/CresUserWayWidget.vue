<script setup lang="ts">
useHead({
  script: [
    {
      key: 'userway-widget',
      tagPosition: 'bodyClose',
      innerHTML: `(function(d){
      var userWayInstance = null;
      var shouldOpenWidget = false;

      d.addEventListener("userway:init_completed", function(event){
        userWayInstance = event.detail.userWayInstance;
        userWayInstance.iconVisibilityOff();

        if (shouldOpenWidget) {
          userWayInstance.widgetOpen();
          shouldOpenWidget = false;
        }
      });

      window.addEventListener("cres:userway-open", function(){
        if (userWayInstance) {
          userWayInstance.widgetOpen();
        } else {
          shouldOpenWidget = true;
        }
      });

      var s = d.createElement("script");
      /* uncomment the following line to override default position*/
      /* s.setAttribute("data-position", 3);*/
      /* uncomment the following line to override default size (values: small, large)*/
      /* s.setAttribute("data-size", "small");*/
      /* uncomment the following line to override default language (e.g., fr, de, es, he, nl, etc.)*/
      /* s.setAttribute("data-language", "language");*/
      /* uncomment the following line to override color set via widget (e.g., #053f67)*/
      /* s.setAttribute("data-color", "#053e67");*/
      /* uncomment the following line to override type set via widget (1=person, 2=chair, 3=eye, 4=text)*/
      /* s.setAttribute("data-type", "1");*/
      /* s.setAttribute("data-statement_text", "Our Accessibility Statement");*/
      /* s.setAttribute("data-statement_url", "http://www.example.com/accessibility");*/
      /* uncomment the following line to override support on mobile devices*/
      /* s.setAttribute("data-mobile", true);*/
      /* uncomment the following line to set custom trigger action for accessibility menu*/
      /* s.setAttribute("data-trigger", "triggerId")*/
      /* uncomment the following line to override widget's z-index property*/
      /* s.setAttribute("data-z-index", 10001);*/
      /* uncomment the following line to enable Live site translations (e.g., fr, de, es, he, nl, etc.)*/
      /* s.setAttribute("data-site-language", "null");*/
      /* s.setAttribute("data-widget_layout", "full"); */
      s.setAttribute("data-account", "DT7GqGv7n2");
      s.setAttribute("src", "https://cdn.userway.org/widget.js");
      (d.body || d.head).appendChild(s);
    })(document)`,
    }
  ],
  noscript: [
    {
      key: 'userway-widget-noscript',
      tagPosition: 'bodyClose',
      innerHTML: 'Please ensure Javascript is enabled for purposes of <a href="https://userway.org">website accessibility</a>'
    }
  ]
})
</script>

<template></template>
