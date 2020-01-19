import React, { Component } from "react";
import "../../style/printPreview";

class PrintPreview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      contentArr: [],
      titleArr: []
    };
  }

  componentDidMount() {
    const that = this;
    const { contentArr, titleArr } = this.state;
    window.onscroll = function() {
      that.scrollHandle();
    };
    for (let i = 0; i < 30; i++) {
      let items = {};
      let items_title = {};
      items["key"] = "key" + i;
      items["name"] = "name" + i;
      items_title["key"] = "key" + i;
      items_title["name"] = "name" + i;
      items_title["color"] = "#000000";
      contentArr.push(items);
      titleArr.push(items_title);
    }
    this.setState(
      {
        contentArr: contentArr,
        titleArr: titleArr
      },
      () => {
        const nodeList = document.querySelectorAll(".left-contents > p");
        const nodeListId = [];
        nodeList.forEach(item => {
          nodeListId.push(item.getAttribute("id"));
        });
        this.state.nodeListId = nodeListId;
      }
    );
  }

  scrollHandle() {
    const rightContents = document.querySelector(".right-contents");
    if (rightContents !== null) {
      const scrollY = window.scrollY;
      if (scrollY > 0) {
        rightContents.style.transition = "top 0.5s";
        rightContents.style.top = 0;
      } else {
        rightContents.style.transition = "top 0.25s";
        rightContents.style.top = "94px";
      }

      let nodeListId = this.state.nodeListId;
      let titleArr = this.state.titleArr;

      for (let i = 0; i < nodeListId.length; i++) {
        let nodes = document.querySelector(`#${nodeListId[i]}`);
        if (
          Number.parseInt(nodes.offsetTop) - scrollY < 600 &&
          Number.parseInt(nodes.offsetTop) - scrollY >= 0
        ) {
          for (let j = 0; j < titleArr.length; j++) {
            if (i === j) {
              titleArr[j]["color"] = "#1D6AF2";
            } else {
              titleArr[j]["color"] = "#000000";
            }
          }
          this.setState({
            titleArr: titleArr
          });
        }
      }
    }
  }

  scrollClick = value => {
    const nodeItem = document.querySelector(`#${value}`);
    const topTitle = document.querySelector(".top-title");
    if (value !== "key0") {
      nodeItem.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    } else {
      topTitle.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  };

  render() {
    return (
      <div className="print-preview-container" id="print-preview-container">
        <div className="top-title">微生物群落多样性组成谱研究报告</div>
        <div className="body-content">
          <div className="content-container">
            <div className="left-contents">
              {this.state.contentArr.map(item => {
                return (
                  <p key={item.key} id={item.key}>
                    {item.name}
                  </p>
                );
              })}
            </div>
            <div className="right-contents" id="title-list">
              {this.state.titleArr.map(item => {
                return (
                  <p
                    key={item.key}
                    style={{ color: item.color }}
                    onClick={() => {
                      this.scrollClick(item.key);
                    }}
                  >
                    {item.name}
                  </p>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default PrintPreview;
