import React, { PureComponent } from "react";
import { Tree } from "antd";
import ReactMarkdown from "react-markdown";
import marked from "marked";
import $ from "jquery";
import { history } from "../../App";
import HomeNav from "../../components/home/HomeNav";
import { handleFetchGet } from "../../request/request";
import api from "../../fetch/fetch";
import "../../style/cloudDoc";
const { TreeNode } = Tree;

const typeObj = {
  "#cloudplot": "云图汇"
};
export default class CloudDoc extends PureComponent {
  currObj;
  offsetTop = 0;
  state = {
    title: "",
    md: "",
    loopArr: [],
    rightNav: [],
    selectedKeys: [],
    expandedKeys: []
  };
  componentDidMount() {
    console.log(this.props);
    const { state } = this.props.location;
    if (state) {
      this.setState({
        title: state.title,
        selectedKeys: state.selectedKeys
      });
      this.getMd(state.url + "?time=" + new Date().getTime());
    } else {
      this.showList();
    }
  }

  // 数据处理
  dataFn = arr => {
    if (!arr || !arr.length) return;
    let params;
    const { match, location } = this.props;
    let title = location.hash
      ? typeObj[location.hash]
        ? typeObj[location.hash]
        : "云图汇"
      : "云图汇";
    let loopArr = [
      {
        title: title,
        key: title,
        selectable: false,
        children: [
          {
            title: "使用帮助",
            key: "使用帮助",
            selectable: false,
            children: []
          }
        ]
      }
    ];
    arr.map((item, index) => {
      if (item.sub_class === match.params.name) {
        params = item;
      }
      loopArr[0].children[0].children.push({
        key: item.title,
        title: item.title,
        selectable: true,
        url: item.doc_addr
      });
    });
    this.paramsFn(params ? params : arr[0]);
    this.setState({
      loopArr
    });
  };

  paramsFn = obj => {
    let title = obj.title;
    let selectedKeys = [obj.title];
    const { location } = this.props;

    let expandedKeys = [
      location.hash
        ? typeObj[location.hash]
          ? typeObj[location.hash]
          : "云图汇"
        : "云图汇",
      "使用帮助",
      obj.title
    ];

    this.setState({
      title,
      selectedKeys,
      expandedKeys
    });

    this.getMd(obj.doc_addr + "?time=" + new Date().getTime());
  };

  // 云文档
  showList = () => {
    const { match, location } = this.props;
    handleFetchGet(api.show_doc)
      .then(res => {
        if (location.hash === "#cloudplot") {
          this.dataFn(res.data.plot_list);
        } else {
          // 在没有找到hash的情况下
          this.dataFn(res.data.plot_list);
        }
      })
      .catch(err => {});
  };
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
    this.getMd(selectedNodes[0].props.url + "?time=" + new Date().getTime());
  };
  render() {
    const loop = data =>
      data.map(item => {
        if (item.children && item.children.length) {
          return <TreeNode {...item}>{loop(item.children)}</TreeNode>;
        }
        return <TreeNode {...item} />;
      });

    const { state } = this.props.location;
    const {
      md,
      title,
      loopArr,
      rightNav,
      selectedKeys,
      expandedKeys
    } = this.state;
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
              defaultExpandedKeys={
                (state && state.expandedKeys) || expandedKeys
              }
              selectedKeys={selectedKeys}
            >
              {loop((state && state.arr) || loopArr)}
            </Tree>
          </div>
          <div className="cd-main-center">
            <div
              className={`cdm-center-content${
                rightNav.length === 0 ? " cdm-center-content--width" : ""
              }`}
            >
              <div className="cdmc-content-title">{title}</div>
              <ReactMarkdown source={md} escapeHtml={false} />
            </div>
          </div>
          <div
            className={`cd-main-right${rightNav.length === 0 ? " hide" : ""}`}
          >
            <ul className="cdm-right-ul">
              {rightNav.map((item, index) => (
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
