import React, { PureComponent } from "react";
import { Tree } from "antd";
import ReactMarkdown from "react-markdown";
import marked from "marked";
import { history } from "../../App";
import HomeNav from "../../components/home/HomeNav";
import { handleFetchGet } from "../../request/request";
import "../../style/cloudDoc";
const { TreeNode } = Tree;
// console.log(
//   marked("#   ↵# dfafdadfafsfasfd adfasdf fa   ↵# fafafd# dfasdf↵↵11111↵==== ")
// );
// const getHtmlTxt = /[^><]+(?=<\/h[12]>)/gi;
// const h12 = /<h[12].*>.*<\/h[12]>/g;
// let html = marked("## kkk \n # dddd");
// let count = 0;
// let arr = [];
// let res = html.replace(h12, function(params, index, str) {
//   console.log(params);
//   console.log(index);
//   console.log(str);
//   count++;
//   let txt = params.match(getHtmlTxt)[0];
//   if (params.indexOf("</h1>") !== -1) {
//     arr.push({
//       txt: txt,
//       class: ""
//     });
//     return `<h1><a className="cdmc-content-a" name=${count}>${txt}</a></h1>`;
//   } else {
//     arr.push({
//       txt: txt,
//       class: " cdmru-li-link-1"
//     });
//     return `<h2><a className="cdmc-content-a" name=${count}>${txt}</a></h2>`;
//   }
// });
// console.log(arr);
// console.log("\n" + res);
// let re = /<h[12].*>.*<\/h[12]>/g;
// let re2 = /[^><]+(?=<\/.+>)/gim;
// var res = str.match(re);
// let html = "<h2 id='222'>adfasdf</h2>";
// let html = marked("## kkk \n # dddd");
// let res = html.replace(re, function(params, index, str) {
//   console.log(params);
//   console.log(index);
//   console.log(str);
//   return "<a>" + params + "</a>";
// });

// const rightNav = [
//   {
//     txt: "标题",
//     class: ""
//   },
//   {
//     txt: "一级",
//     class: " cdmru-li-link-1"
//   }
// ];
export default class CloudDoc extends PureComponent {
  state = {
    md: "",
    rightNav: [],
    selectedKeys: []
  };
  componentDidMount() {
    this.setState({
      selectedKeys: this.props.location.state.selectedKeys
    });
    this.getMd(this.props.location.state.url);
  }
  getMd = url => {
    handleFetchGet(url)
      .then(res => {
        console.log(res);
        const getHtmlTxt = /[^><]+(?=<\/h[12]>)/gi;
        const h12 = /<h[12].*>.*<\/h[12]>/g;
        let html = marked(res.data.replace(/↵/g, "\n"));
        console.log(html);
        let count = 0;
        let arr = [];
        let result = html.replace(h12, function(params, index, str) {
          // console.log(params);
          // console.log(index);
          // console.log(str);
          count++;
          let txt = params.match(getHtmlTxt)[0];
          if (params.indexOf("</h1>") !== -1) {
            arr.push({
              txt: txt,
              class: "",
              name: count
            });
            return `<h1><a className="cdmc-content-a" name=${count}>${txt}</a></h1>`;
          } else {
            arr.push({
              txt: txt,
              class: " cdmru-li-link-1",
              name: count
            });
            return `<h2><a className="cdmc-content-a" name=${count}>${txt}</a></h2>`;
          }
        });
        console.log(result);
        console.log(arr);
        this.setState({
          md: result,
          rightNav: arr
        });
      })
      .catch(err => {});
  };
  onSelect = (selectedKeys, { selectedNodes }) => {
    // console.log(selectedNodes);
    if (!selectedKeys.length) return;
    this.setState({
      selectedKeys: selectedKeys
    });
    this.getMd(selectedNodes[0].props.url);
  };
  render() {
    const loop = data =>
      data.map(item => {
        if (item.children && item.children.length) {
          return <TreeNode {...item}>{loop(item.children)}</TreeNode>;
        }
        return <TreeNode {...item} />;
      });
    return (
      <div className="cloud-doc">
        <HomeNav isClassroom={true} />
        <div className="cloud-doc-main">
          <div className="cd-main-left">
            <div className="cdm-left-back" onClick={() => history.goBack()}>
              &lt;云文档
            </div>
            <Tree
              onSelect={this.onSelect}
              defaultExpandedKeys={this.props.location.state.expandedKeys}
              selectedKeys={this.state.selectedKeys}
            >
              {loop(this.props.location.state.arr)}
            </Tree>
          </div>
          <div className="cd-main-center">
            <div className="cdm-center-content">
              <ReactMarkdown source={this.state.md} escapeHtml={false} />
            </div>
          </div>
          <div className="cd-main-right">
            <ul className="cdm-right-ul">
              <li className="cdmr-ul-li cdmr-ul-li-active">
                <a className="cdmru-li-a">16156</a>
              </li>
              <li className="cdmr-ul-li">
                <a className="cdmru-li-a cdmru-li-link-1">1564564</a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }
}
