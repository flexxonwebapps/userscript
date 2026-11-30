// ==UserScript==
// @name         Acumatica Live - [Dashboard]: Run Wiki Widget Scripts
// @namespace    https://github.com/flexxonwebapps
// @version      26.1130.3
// @description  Dashboard addon functions for capturing script-text in PRE elements and run it as expected.
// @author       You
// @match        https://flexxonlive.go.akamai-access.com/FlexxonLive/*
// @updateURL    https://raw.githubusercontent.com/flexxonwebapps/userscript/main/system-wikipage-runpretagfordoingscripts.user.js
// @downloadURL  https://raw.githubusercontent.com/flexxonwebapps/userscript/main/system-wikipage-runpretagfordoingscripts.user.js
// @icon         https://www.flexxon.com/wp-content/uploads/2021/04/cropped-Favicon-1-1.ico
// @grant        none
// ==/UserScript==

//~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
(function() {
    'use strict';
	
	const reqWikiPageByDashboardID = ['DB000102'];
	
	if(reqWikiPageByDashboardID instanceof Array){
		const reqMainElmClass = 'acumaticadashboard-wikipageframe';
		const reqPreScriptElmClass = 'wikipostedscriptingtags';

		const d = document, screenTimer = setInterval(function(){
			if(typeof __screenID != 'undefined'){
				var sID = __screenID.replace(/\./g,'').toString();
				if(sID){
					if(reqWikiPageByDashboardID.indexOf(sID)==-1){
						clearInterval(screenTimer);
					} else {
						const statusAttr = 'data-status', doneMarker = 'script-loadingdone';
						const reqWikiElms = d.querySelectorAll('div.'+reqMainElmClass+':not(['+statusAttr+'="'+doneMarker+'"]');
						reqWikiElms.forEach(function(wkElm){
							if(wkElm.getAttribute(statusAttr)==doneMarker) return;
							const wikiPN = wkElm.parentNode;
							const reqPreScriptTags = wikiPN.querySelectorAll('textarea.'+reqPreScriptElmClass);
							reqPreScriptTags.forEach(function(preScriptTag){
								try {
									var script = d.createElement("SCRIPT");
									script.textContent = preScriptTag.textContent;
									d.body.appendChild(script);
									wkElm.setAttribute("data-status", "loading-done");
								} catch (err) {
									console.error("Error running post script:", err);
								}
							});
						});
					}
				}
			}
		},1200);
	}
})();
