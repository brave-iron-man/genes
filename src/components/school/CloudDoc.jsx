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
// const getHtmlTxt = /[^><]+(?=<\/h[12]>)/gi;
// const h12 = /<h[12].*>.*<\/h[12]>/g;
// let str = "# dddd \n## llll";
// let str = "#   ↵# dfafdadfafsfasfd adfasdf fa   ↵# fafafd# dfasdf↵↵11111↵==== ";
// str = str.replace(/↵/g, "\n");
// let html = marked(str);
// let count = 0;
// let arr = [];
// let res = html.replace(h12, function(params, index, str) {
//   console.log(params);
//   console.log(index);
//   console.log(str);
//   let txt = params.match(getHtmlTxt);
//   if (txt && txt.length) {
//     count++;
//     if (params.indexOf("</h1>") !== -1) {
//       arr.push({
//         txt: txt[0],
//         class: "",
//         name: count
//       });
//       return `<h1><a className="cdmc-content-a" name=${count}>${txt}</a></h1>`;
//     } else {
//       arr.push({
//         txt: txt[0],
//         class: " cdmru-li-link-1",
//         name: count
//       });
//       return `<h2><a className="cdmc-content-a" name=${count}>${txt}</a></h2>`;
//     }
//   } else {
//     return params;
//   }
// });
// console.log(arr);
// console.log("\n" + res);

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
  // <div class='cdmc-content-title'>11</div>
  currObj;
  offsetTop = 0;
  state = {
    title: "",
    md: "",
    // "<h1><a class='cdmc-content-a' name='1'>111111</a></h1> \n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \n dddddddddddddddddddd\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \ndddddkkkkk\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \nddddd\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \n<h1><a class='cdmc-content-a' name='2'>dddddddddddddddddddd</a></h1>\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \n111111 \n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \ndddddddddddddddddddd\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \ndddddkkkkk\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \nddddd\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \nddddd\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \n <h1><a class='cdmc-content-a' name='3'>111111</a></h1> \n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \n dddddddddddddddddddd\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \ndddddkkkkk\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \nddddd\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \n<h1><a class='cdmc-content-a' name='4'>dddddddddddddddddddd</a></h1>\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \n111111 \n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \ndddddddddddddddddddd\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \ndddddkkkkk\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \nddddd\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \nddddd\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \n ",
    rightNav: [
      // {
      //   txt: "11",
      //   class: "",
      //   name: 1
      // },
      // {
      //   txt: "22",
      //   class: "",
      //   name: 2
      // },
      // {
      //   txt: "33",
      //   class: "",
      //   name: 3
      // },
      // {
      //   txt: "44",
      //   class: "",
      //   name: 4
      // }
    ],
    selectedKeys: []
  };
  componentDidMount() {
    this.setState({
      title: this.props.location.state.title,
      selectedKeys: this.props.location.state.selectedKeys
    });

    // setTimeout(() => {
    // let _this = this;
    // let windowTop = 0;
    // this.clickAnchor();
    // this.scrollInside($(window).scrollTop());
    // $(window).scroll(function() {
    //   windowTop = $(window).scrollTop();
    //   _this.scrollInside(windowTop);
    // $(".cdm-right-ul a").each(function() {
    //   _this.currObj = $(
    //     "[name='" +
    //       $(this)
    //         .attr("href")
    //         .replace(/#/, "") +
    //       "']"
    //   );
    //   _this.offsetTop = _this.currObj.offset().top;
    //   if (windowTop + 65 > _this.offsetTop) {
    //     $(".cdm-right-ul li").removeClass("cdmr-ul-li-active");
    //     $(this)
    //       .parent("li")
    //       .addClass("cdmr-ul-li-active");
    //     return;
    //   } else if (windowTop <= 60) {
    //     $(".cdm-right-ul li").removeClass("cdmr-ul-li-active");
    //   }
    // });
    // });
    // }, 1000);
    this.getMd(this.props.location.state.url);
  }
  scrollFn = () => {
    let windowTop = 0;
    let _this = this;
    this.clickAnchor();
    this.scrollInside($(window).scrollTop());
    $(window).scroll(function() {
      windowTop = $(window).scrollTop();
      _this.scrollInside(windowTop);
      // $(".cdm-right-ul a").each(function() {
      //   _this.currObj = $(
      //     "[name='" +
      //       $(this)
      //         .attr("href")
      //         .replace(/#/, "") +
      //       "']"
      //   );
      //   _this.offsetTop = _this.currObj.offset().top;
      //   if (windowTop + 65 > _this.offsetTop) {
      //     $(".cdm-right-ul li").removeClass("cdmr-ul-li-active");
      //     $(this)
      //       .parent("li")
      //       .addClass("cdmr-ul-li-active");
      //     return;
      //   } else if (windowTop <= 60) {
      //     $(".cdm-right-ul li").removeClass("cdmr-ul-li-active");
      //   }
      // });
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
      _this.offsetTop = _this.currObj.offset().top;
      // console.log(windowTop, offsetTop);
      if (windowTop + 65 > _this.offsetTop) {
        $(".cdm-right-ul li").removeClass("cdmr-ul-li-active");
        $(this)
          .parent("li")
          .addClass("cdmr-ul-li-active");
        return;
      } else if (windowTop <= 60) {
        $(".cdm-right-ul li").removeClass("cdmr-ul-li-active");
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
      _this.offsetTop = _this.currObj.offset().top;
      $("html, body").animate(
        {
          scrollTop: _this.offsetTop - 60
        },
        200,
        "swing"
      );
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
      title: selectedNodes[0].props.contentTitle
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
              <div className="cdmc-content-title">{this.state.title}</div>
              <ReactMarkdown source={this.state.md} escapeHtml={false} />
            </div>
          </div>
          <div className="cd-main-right">
            <ul className="cdm-right-ul">
              {this.state.rightNav.map((item, index) => (
                <li className="cdmr-ul-li" key={item.txt}>
                  <a
                    className={`cdmru-li-a ${item.class}`}
                    href={`#${item.name}`}
                  >
                    {item.txt}
                  </a>
                </li>
              ))}
              {/* <li className="cdmr-ul-li cdmr-ul-li-active">
                <a className="cdmru-li-a">16156</a>
              </li>
              <li className="cdmr-ul-li">
                <a className="cdmru-li-a cdmru-li-link-1">1564564</a>
              </li> */}
            </ul>
          </div>
        </div>
      </div>
    );
  }
}
