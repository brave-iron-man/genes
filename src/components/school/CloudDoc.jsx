import React, { PureComponent } from "react";
import { Tree } from "antd";
import ReactMarkdown from "react-markdown";
import marked from "marked";
import $ from "jquery";
import { history } from "../../App";
import HomeNav from "../../components/home/HomeNav";
import { handleFetchGet } from "../../request/request";
import "../../style/cloudDoc";
const { TreeNode } = Tree;

export default class CloudDoc extends PureComponent {
  currObj;
  offsetTop = 0;
  state = {
    title: "",
    md: "",
    rightNav: [],
    selectedKeys: []
  };
  componentDidMount() {
    console.log(this.props);
    this.setState({
      title: this.props.location.state.title,
      selectedKeys: this.props.location.state.selectedKeys
    });
    this.getMd(
      this.props.location.state.url + "?token=" + new Date().getTime()
    );
  }
  scrollFn = () => {
    let windowTop = 0;
    let _this = this;
    this.clickAnchor();
    this.scrollInside($(window).scrollTop());
    $(window).scroll(function() {
      windowTop = $(window).scrollTop();
      _this.scrollInside(windowTop);
    });
  };
  scrollInside = windowTop => {
    let _this = this;
    $(".cdm-right-ul a").each(function() {
      _this.currObj = $(
        "[name='" +
          $(this)
            .attr("href")
            .replace(/#/, "") +
          "']"
      );
      if (_this.currObj.offset() && _this.currObj.offset().top) {
        _this.offsetTop = _this.currObj.offset().top;
        if (windowTop + 105 > _this.offsetTop) {
          $(".cdm-right-ul li").removeClass("cdmr-ul-li-active");
          $(this)
            .parent("li")
            .addClass("cdmr-ul-li-active");
          return;
        } else if (windowTop <= 90) {
          $(".cdm-right-ul li").removeClass("cdmr-ul-li-active");
        }
      }
    });
  };
  clickAnchor = function() {
    let _this = this;
    $(".cdm-right-ul li").click(function(e) {
      e.preventDefault();
      _this.currObj = $(
        "[name='" +
          $(this)
            .children("a")
            .attr("href")
            .replace(/#/, "") +
          "']"
      );
      if (_this.currObj.offset() && _this.currObj.offset().top) {
        _this.offsetTop = _this.currObj.offset().top;
        $("html, body").animate(
          {
            scrollTop: _this.offsetTop - 103
          },
          200,
          "swing"
        );
      }
    });
  };
  getMd = url => {
    handleFetchGet(url)
      .then(res => {
        const getHtmlTxt = /[^><]+(?=<\/h[12]>)/gi;
        const h12 = /<h[12].*>.*<\/h[12]>/g;
        let html = marked(res.data.replace(/↵/g, "\n"));
        let count = 0;
        let arr = [];
        let result = html.replace(h12, function(params, index, str) {
          // console.log(params);
          // console.log(index);
          // console.log(str);
          let txt = params.match(getHtmlTxt);
          if (txt && txt.length) {
            count++;
            if (params.indexOf("</h1>") !== -1) {
              arr.push({
                txt: txt[0],
                class: "",
                name: count
              });
              return `<h1><a class="cdmc-content-a" name=${count}>${txt[0]}</a></h1>`;
            } else {
              arr.push({
                txt: txt[0],
                class: " cdmru-li-link-1",
                name: count
              });
              return `<h2><a class="cdmc-content-a" name=${count}>${txt[0]}</a></h2>`;
            }
          } else {
            return params;
          }
        });
        this.setState(
          {
            md: result,
            rightNav: arr
          },
          () => {
            this.scrollFn();
          }
        );
      })
      .catch(err => {});
  };
  onSelect = (selectedKeys, { selectedNodes }) => {
    // console.log(selectedNodes);
    if (!selectedKeys.length) return;
    $(window).scrollTop(0);
    this.setState({
      selectedKeys: selectedKeys,
      title: selectedNodes[0].props.title
    });
    this.getMd(selectedNodes[0].props.url + "?token=" + new Date().getTime());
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
        <HomeNav isClassroom={true} isColor={true} />
        <div className="cloud-doc-shade"></div>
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
            <div
              className={`cdm-center-content${
                this.state.rightNav.length === 0
                  ? " cdm-center-content--width"
                  : ""
              }`}
            >
              <div className="cdmc-content-title">{this.state.title}</div>
              <ReactMarkdown source={this.state.md} escapeHtml={false} />
            </div>
          </div>
          <div
            className={`cd-main-right${
              this.state.rightNav.length === 0 ? " hide" : ""
            }`}
          >
            <ul className="cdm-right-ul">
              {this.state.rightNav.map((item, index) => (
                <li className="cdmr-ul-li" key={index}>
                  <a
                    className={`cdmru-li-a ${item.class}`}
                    href={`#${item.name}`}
                  >
                    {item.txt}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="cloud-doc-footer"></div>
      </div>
    );
  }
}
