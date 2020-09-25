import React, { Component } from "react";
import { Menu, Icon } from "antd";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import { VideoNodataComponent } from "../common/VideosComponent";
import { ListeningTaskMenu } from "../common/MenuComponent";
import { analysisClass, dataTransformMenu } from "../../utils/chapterName";
import { history } from "../../App";
import "../../style/listTaskComponent";

export default class ListenTaskComponent extends Component {
  state = {
    headerArr: [
      {
        icon: "icon-fail1",
        count: 0,
        class: "ltcs-ul-li-count"
      },
      {
        icon: "icon-success2",
        count: 0,
        class: "ltcs-ul-li-count"
      },
      {
        icon: "icon-wait",
        count: 0,
        class: "ltcs-ul-li-count"
      }
    ],
    menuList: [],
    status: "",
    tab: 0
  };

  componentDidMount() {
    let arr = [
      {
        chapter: "seq_length",
        task_id: "b0712ce2-52db-48b3-9324-72c76b356403",
        state: "successful",
        record: "seq_length-ce68c5a381b0",
        error_reason:
          "b0712ce2-52db-48b3-9324-72c76b356403b0712ce2-52db-48b3-9324-72c76b356403"
      },
      {
        chapter: "seq_length",
        task_id: "b0712ce2-52db-48b3-9324-72c76b356403",
        state: "successful",
        record: "seq_length-ce68c5a38100",
        error_reason: ""
      },
      {
        chapter: "taxa_stats",
        task_id: "b0712ce2-52db-48b3-9324-72c76b356403",
        state: "successful",
        record: "seq_length-ce68c5a381b1",
        error_reason: ""
      },
      {
        chapter: "taxa_composition",
        task_id: "b0712ce2-52db-48b3-9324-72c76b356403",
        state: "successful",
        record: "seq_length-ce68c5a381b2",
        error_reason: ""
      },
      {
        chapter: "rarefaction",
        task_id: "b0712ce2-52db-48b3-9324-72c76b356403",
        state: "successful",
        record: "seq_length-ce68c5a381b3",
        error_reason: ""
      },
      {
        chapter: "specaccum",
        task_id: "b0712ce2-52db-48b3-9324-72c76b356403",
        state: "successful",
        record: "seq_length-ce68c5a381b4",
        error_reason: ""
      },
      {
        chapter: "nmds",
        task_id: "b0712ce2-52db-48b3-9324-72c76b356403",
        state: "successful",
        record: "seq_length-ce68c5a381b5",
        error_reason: ""
      },
      {
        chapter: "pca",
        task_id: "b0712ce2-52db-48b3-9324-72c76b356403",
        state: "successful",
        record: "seq_length-ce68c5a381b6",
        error_reason: ""
      },
      {
        chapter: "topology",
        task_id: "b0712ce2-52db-48b3-9324-72c76b356403",
        state: "successful",
        record: "seq_length-ce68c5a381b7",
        error_reason: ""
      }
    ];

    this.setState({
      status: "failed",
      menuList: dataTransformMenu(analysisClass, arr)
    });
  }

  // 路由跳转
  routeFn = (params, status) => {
    if (!params || !status || status === "running") return;
    history.push({
      pathname: params.route,
      state: {
        ...params
      }
    });
  };
  render() {
    // const { arr, status } = this.props;
    let { headerArr, status, menuList } = this.state;
    return (
      <div className="listen-task-component-style">
        {/* 头部 */}
        <ul className="lt-component-style-ul clear">
          {headerArr.map((item, index) => (
            <li className="ltc-style-ul-li fr" key={item.icon}>
              <IconFontSymbol icon={item.icon} style={{ fontSize: 16 }} />
              <span className={item.class}>{item.count}</span>
            </li>
          ))}
        </ul>
        {/* 内容 */}
        <div className="lt-component-style-content">
          <div className="ltc-style-content-title">分析记录（成功）</div>
          <div className="ltc-style-content-menu">
            <ListeningTaskMenu
              arr={menuList}
              status={status}
              route={this.routeFn}
            />
          </div>
        </div>
      </div>
    );
  }
}
