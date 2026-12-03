// ==UserScript==
// @name         Acumatica Live: [Purchase Receipts] Checking Branch
// @namespace    https://github.com/flexxonwebapps
// @version      26.1130.1
// @description  Checking the branch data of PR, PO, and warehouse. Show alert if not matched. And highlight IPO Transfer Vendor PN.
// @author       Martin M
// @match        https://flexxonlive.go.akamai-access.com/FlexxonLive/*
// @updateURL    https://raw.githubusercontent.com/flexxonwebapps/userscript/main/system-prbranchmonitoring.user.js
// @downloadURL  https://raw.githubusercontent.com/flexxonwebapps/userscript/main/system-prbranchmonitoring.user.js
// @icon         https://www.flexxon.com/wp-content/uploads/2021/04/cropped-Favicon-1-1.ico
// @grant        none
// ==/UserScript==

//============================================================
//============================================================

function showErrorBox(x,aElm,timeInSec,zIdx){
    // Create error box element
    var d = document, errElmID = 'brancherrorbox', oErrBox = d.getElementById(errElmID);
    if(oErrBox) oErrBox.parentNode.removeChild(oErrBox);
    var errBox = d.createElement('DIV');

    // Style the error box
    errBox.id = errElmID;
    errBox.style.cssText = 'position:fixed;top:0;right:0;max-width:40%;font-family:arial,sans-serif;font-size:24px;color:#fff;border:1px solid #eee;box-shadow:0px 2px 2px rgba(0,0,0,0.4);background:Crimson;padding:6px 12px;margin:20px;opacity:0;';
    errBox.style.transition = 'opacity 0.3s ease-in-out'; // Add transition for fade effect
    errBox.style.zIndex = zIdx||9999;

    // Set the error message
    errBox.innerHTML = x;
    (aElm||d.body).appendChild(errBox);

    // Trigger fade-in
    setTimeout(function(){
        if(errBox) errBox.style.opacity = '1';
    },0);
    var sec = timeInSec||3;
    // Fade out and remove after 3 seconds
    setTimeout(function(){
        if(errBox) errBox.style.opacity = '0';
    }, sec*1000);
    setTimeout(function(){
        if(errBox) errBox.parentNode.removeChild(errBox);
    }, sec*1100); // Match transition duration
}

function rInText(h){
    return h.innerHTML.replace(/<[^>]*>?/gm,'').replace(/(^\s+|\s+$)/g,'').replace(/&nbsp;/g,'')||'';
}

function rBranchCheckingAction(x,i){
    var errMsg = 'UserJS:: PR Branch '+x+' are NOT matched! (@Row#'+(i+1)+')';
    showErrorBox(errMsg);
    console.log(errMsg);
    return errMsg;
}

function rReqElms(){
    const d = document; let lineHdr, lineBD;
    let nbrPR = d.getElementById('ctl00_phF_form_t0_edReceiptNbr_text');
    if(!nbrPR) nbrPR = d.getElementById('edDocument-ReceiptNbr_text');
    let lineTB = d.getElementById('ctl00_phG_tab_t0_grid_dataT0');
    if(nbrPR){
        if(lineTB){
            lineHdr = lineTB.getElementsByTagName('THEAD')[0].getElementsByTagName('TR')[0];
            lineBD = lineTB.getElementsByTagName('TBODY')[0];
        } else {
            lineTB = d.getElementById('tabbar_tab-Details_content');
            if(lineTB){
                lineHdr = lineTB.querySelector('div.grid-header-wrap.au-target[ref="elemHeaderWrap"][au-target-id] > table.grid-header-table.au-target[ref="elemHeaderTable"][au-target-id] > thead > tr[role="rowheader"]');
                lineBD = lineTB.querySelector('div.grid-content-wrap.au-target[ref="elemContentWrap"][au-target-id] > table.grid-content-table.au-target[ref="elemRows"][au-target-id] > tbody');
            }
        }
    }
    return {prNbr:nbrPR,tableframe:lineTB,tableheader:lineHdr,tablebody:lineBD};
}
function runBranchChecking(branchPR,lineHdr,lineBD,hdrElm){
    let branchIdx = -1, whIdx = -1, vPartIdx = -1;
    if(branchPR && lineHdr && lineBD){
        var hdrTDs = lineHdr.getElementsByTagName(hdrElm), hdrTT;
        for(var i=0;i<hdrTDs.length;i++){
            hdrTT = hdrTDs[i].innerHTML.replace(/<[^>]*>?/gm,'').replace(/(^\s+|\s+$)/g,'');
            if(hdrTT == 'Branch') branchIdx = i;
            if(hdrTT == 'Warehouse') whIdx = i;
            if(hdrTT == 'Vendor P/N') vPartIdx = i;
            if(branchIdx!=-1&&whIdx!=-1&&vPartIdx!=-1){
                //console.log('UserJS:: Got all required harder index.');
                break;
            }
        }
    }
    if(branchIdx>=0||whIdx>=0||vPartIdx>=0){
        var bodyTRs = lineBD.getElementsByTagName('TR'), lineTDs, odrBranch, whBranch, vendorPN, errMsg;
        for(i=0;i<bodyTRs.length;i++){
            if((bodyTRs[i].id && bodyTRs[i].id!='ctl00_phG_tab_t0_grid_newRow')||bodyTRs[i].getAttribute('role')=='row'){
                lineTDs = bodyTRs[i].getElementsByTagName('TD'); errMsg = null;
                if(branchIdx>=0) odrBranch = rInText(lineTDs[branchIdx]).replace('FL','F');
                if(whIdx>=0) whBranch = 'F'+(rInText(lineTDs[whIdx]).substring(0, 1)||'');
                if(vPartIdx>=0) vendorPN = rInText(lineTDs[vPartIdx])||'';
                if(branchIdx>=0&&whIdx>=0){
                    var wrongIdx = [0,0];
                    if(odrBranch && (odrBranch!=branchPR)) wrongIdx[0]++;
                    if(whBranch && (whBranch!=branchPR)) wrongIdx[1]++;
                    if(wrongIdx[0]>0||wrongIdx[1]>0){
                        errMsg = rBranchCheckingAction('vs Order & Warehouse Branches',i);
                        break;
                    }
                } else {
                    if(branchIdx>=0){
                        if(odrBranch && (odrBranch!=branchPR)){
                            errMsg = rBranchCheckingAction('& Order Branch',i);
                            break;
                        }
                    }
                    if(whIdx>=0){
                        if(whBranch && (whBranch!=branchPR)){
                            errMsg = rBranchCheckingAction('& WH Branch',i);
                            break;
                        }
                    }
                }
                if(vPartIdx>=0){
                    if(lineTDs[vPartIdx].style.color.toLowerCase() != 'red'){
                        if(vendorPN == 'IPO Transfer' || (vendorPN.indexOf('IPO')!=-1 && vendorPN.indexOf('Transfer')!=-1)){
                            lineTDs[vPartIdx].style.color = 'red';
                            lineTDs[vPartIdx].style.background = 'mistyrose';
                        }
                    }
                }
                //console.log(([branchPR,odrBranch,whBranch]).toString());
            }
        }
        if(!errMsg) console.log('UserJS:: No dismatched branches found!',lineBD);
        return errMsg;
    }
}
function branchCheckingForPR(){
    let loopCheck = setInterval(function(){
        const reqElm = rReqElms();
        const nbrPR = reqElm.prNbr, lineHdr = reqElm.tableheader, lineBD = reqElm.tablebody;
        if(nbrPR&&lineHdr&&lineBD){
            clearInterval(loopCheck); loopCheck = null;
            console.log('UserJS:: [Branch Checking Function] elements are ready!');
            const intervalCheck = function(tm){
                setTimeout(function(){
                    const nbrPR = reqElm.prNbr, lineHdr = reqElm.tableheader, lineBD = reqElm.tablebody;
                    const branchPR = (nbrPR.value||'').substring(0, 2);
                    const errMsg = runBranchChecking(branchPR,lineHdr,lineBD,(reqElm.tableframe.id=='tabbar_tab-Details_content'?'TH':'TD'));
                    const nTM = errMsg?3600:600;
                    intervalCheck(nTM);
                },tm);
            }
            intervalCheck(0);
        }
    },600);
}
(function() {
    'use strict';
    var screenTimer = setInterval(function(){
        if(typeof __screenID != 'undefined'){
            clearInterval(screenTimer);
            screenTimer=null;
            var sID = __screenID.replace(/\./g,'').toString();
            if(sID=='PO302000') branchCheckingForPR();
        }
    },600);
})();
/*
function checkingItemForTransferIPO(lineBD,vPartIdx){
    if(vPartIdx>=0){
        var bodyTRs = lineBD.getElementsByTagName('TR'), vendorPN, tdText;
        for(i=0;i<bodyTRs.length;i++){
            if((bodyTRs[i].id && bodyTRs[i].id!='ctl00_phG_tab_t0_grid_newRow')||(bodyTRs[i].getAttribute('role')=='row'&&bodyTRs[i].className.indexOf('alt-row')!=-1)){
                vendorPN = bodyTRs[i].getElementsByTagName('TD')[vPartIdx];
                if(vendorPN) tdText = (vendorPN.innerHTML||'').replace(/<[^>]*>?/gm,'').replace(/&nbsp;/g,' ').replace(/(^\\s+|\\s+$)/g,"").toUpperCase();
                if(tdText == 'IPO Transfer' || (tdText.indexOf('IPO')!=-1 && tdText.indexOf('Transfer')!=-1)){
                    vendorPN.style.color = 'red';
                } else {
                    tdText = '';
                }
            }
        }
    }
}
*/
