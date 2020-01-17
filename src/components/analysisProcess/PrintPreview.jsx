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
    const contentArr = this.state.contentArr;
    const titleArr = this.state.titleArr;
    const that = this;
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
      items_title["color"] = "#000";
      contentArr.push(items);
      titleArr.push(items_title);
    }
    this.setState(
      {
        contentArr: contentArr,
        titleArr: titleArr
      },
      () => {
        const nodeList = document.querySelectorAll(".content-details > p");
        const nodeListId = [];
        nodeList.forEach(item => {
          nodeListId.push(item.getAttribute("id"));
        });
        this.state.nodeListId = nodeListId;
      }
    );
  }

  scrollHandle() {
    let titleList = document.querySelector("#title-list");
    if (titleList != null) {
      let nodeListId = this.state.nodeListId;
      let titleArr = this.state.titleArr;
      let scrollTop =
        document.documentElement.scrollTop || document.body.scrollTop;
      if (scrollTop >= 94) {
        titleList.style.position = "absolute";
        titleList.style.top = `${scrollTop - 94}px`;
      } else {
        titleList.style.position = "static";
        titleList.style.top = "0px";
      }
      for (let i = 0; i < nodeListId.length; i++) {
        let nodes = document.querySelector(`#${nodeListId[i]}`);
        if (
          Number.parseInt(nodes.offsetTop) - scrollTop < 400 &&
          Number.parseInt(nodes.offsetTop) - scrollTop > 10
        ) {
          for (let j = 0; j < titleArr.length; j++) {
            if (i === j) {
              titleArr[j]["color"] = "red";
            } else {
              titleArr[j]["color"] = "#000";
            }
          }
          this.setState({
            titleArr: titleArr
          });
        }
      }
    }
  }

  render() {
    return (
      <div className="print-preview-container" id="body-content">
        <div className="top-title">微生物群落多样性组成谱研究报告</div>
        <div className="body-content">
          <div className="content-details">
            {this.state.contentArr.map(item => {
              return (
                <p key={item.key} id={item.key}>
                  {item.name}
                </p>
              );
            })}
          </div>
          <div className="title-list" id="title-list">
            <div className="list-detail">
              {this.state.titleArr.map(item => {
                return (
                  <p key={item.key} style={{ color: item.color }}>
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
