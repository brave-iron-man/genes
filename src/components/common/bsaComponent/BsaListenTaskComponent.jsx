import React, { Component } from "react";
import { message } from "antd";
import { IconFontSymbol } from "../IconFontComponent";
import { ListeningTaskMenu } from "../MenuComponent";
import { bsaDataProcessing } from "./BsaAnalysisComponent";
import { history } from "../../../App";
import store from "../../../redux/config/Store";
import { handleFetchGet, handleFetchPostJson } from "../../../request/request";
import "../../../style/listTaskComponent";
import { deepcopy } from "../../../utils/tableMethods";

const recordTitle = {
  0: "分析记录（排队中）",
  1: "分析记录（进行中）",
  2: "分析记录（成功）",
  3: "分析记录（失败）"
};

const headerArr = [
  {
    icon: "icon-queue",
    count: 0,
    class: "ltcs-ul-li-count"
  },
  {
    icon: "icon-wait",
    count: 0,
    class: "ltcs-ul-li-count"
  },

  {
    icon: "icon-success2",
    count: 0,
    class: "ltcs-ul-li-count"
  },
  {
    icon: "icon-fail1",
    count: 0,
    class: "ltcs-ul-li-count"
  }
];

const menuList = [
  {
    status: "inqueue",
    count: 0,
    arr: []
  },
  {
    status: "running",
    count: 0,
    arr: []
  },
  {
    status: "successful",
    count: 0,
    arr: []
  },
  {
    status: "failed",
    count: 0,
    arr: []
  }
];

class BsaListenTaskComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      headerArr: [
        {
          icon: "icon-queue",
          count: 0,
          class: "ltcs-ul-li-count"
        },
        {
          icon: "icon-wait",
          count: 0,
          class: "ltcs-ul-li-count"
        },

        {
          icon: "icon-success2",
          count: 0,
          class: "ltcs-ul-li-count"
        },
        {
          icon: "icon-fail1",
          count: 0,
          class: "ltcs-ul-li-count"
        }
      ],
      menuList: [
        {
          status: "inqueue",
          count: 0,
          arr: []
        },
        {
          status: "running",
          count: 0,
          arr: []
        },
        {
          status: "successful",
          count: 0,
          arr: []
        },
        {
          status: "failed",
          count: 0,
          arr: []
        }
      ],
      tab: 1,
      taskAlert: false
    };
  }

  componentDidMount() {
    document.onclick = e => {
      e = window.event || e;
      let parentEle = document.getElementById("listen-task-component-style");
      if (!parentEle.contains(e.target)) {
        this.setState({
          taskAlert: false
        });
      }
    };

    this.getTask();
    React.prototype.webSocket.onmessage = res => {
      if (JSON.parse(res.data).requestid) {
        React.prototype.requestid = JSON.parse(res.data).requestid;
      } else {
        if (JSON.parse(res.data).state == "successful") {
          this.props.monitoringCallback(JSON.parse(res.data).rnumber, "del");
        }
        this.getTask();
      }
    };
  }

  getTask = () => {
    const project_id =
      this.props.project_id ||
      (store.getState().bsaAnalysis.bsaAnalysis_data &&
        store.getState().bsaAnalysis.bsaAnalysis_data.project_id);
    const menuListCopy = deepcopy(menuList);
    const headerArrCopy = deepcopy(headerArr);
    handleFetchGet(`bsa/task_state/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        const task_list = res.data.task_list || [];
        const params = bsaDataProcessing(
          menuListCopy,
          headerArrCopy,
          task_list
        );
        this.setState({
          menuList: params.menuList,
          headerArr: params.headerArr
        });
      }
    });
  };

  componentWillReceiveProps(props) {
    if (props.reSetTask) {
      this.getTask();
    }
  }

  componentWillUnmount() {
    document.onclick = null;
  }

  delRecord = params => {
    const project_id =
      this.props.project_id ||
      (store.getState().bsaAnalysis.bsaAnalysis_data &&
        store.getState().bsaAnalysis.bsaAnalysis_data.project_id);
    handleFetchPostJson("bsa/del_record/", {
      project_id: project_id,
      rnumber: params.name,
      chapter: params.chapter,
      long_chapter: params.long_chapter
    }).then(res => {
      if (res.data.code === 2000) {
        message.success("删除成功");
        this.props.monitoringCallback(params.name, "del");
        this.getTask();
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 记录切换
  tabFn = tab => {
    this.setState({
      tab,
      taskAlert: true
    });
  };

  routeFn = params => {
    if (params.state == "successful") {
      if ("/bsaAnalysisProcess" + params.path == window.location.pathname) {
        this.props.monitoringCallback(params.name);
      } else {
        history.push({
          pathname: "/bsaAnalysisProcess" + params.path,
          state: {
            type: "bsaAnalysis",
            record_id: params.name
          }
        });
      }
      sessionStorage.setItem(
        "menuChangebsaAnalysisProcess",
        JSON.stringify([params.path.split("/")[1]])
      );
      sessionStorage.setItem("bsaAnalysisProcess", params.path.split("/")[2]);
    } else {
      if (params.state == "failed") {
        message.error("这是一个运行失败的任务");
      } else {
        message.warning("任务正在运行中，请稍后再点击");
      }
    }
  };

  render() {
    let { headerArr, menuList, tab, taskAlert } = this.state;
    return (
      <div
        className="listen-task-component-style"
        id="listen-task-component-style"
      >
        {/* 头部 */}
        <ul className="lt-component-style-ul">
          {headerArr.map((item, index) => (
            <li
              className="ltc-style-ul-li"
              key={item.icon}
              onClick={() => this.tabFn(index)}
            >
              <IconFontSymbol icon={item.icon} style={{ fontSize: 16 }} />
              <span className={item.class}>
                {item.count}
                <div
                  className={`ltcs-ul-li-row ${
                    taskAlert && tab === index ? " ltcs-ul-li-row-active" : ""
                  }`}
                ></div>
              </span>
            </li>
          ))}
        </ul>
        {/* 内容 */}
        <div
          className={`lt-component-style-content ${
            taskAlert ? " lt-component-style-content-active" : ""
          }`}
        >
          <div className="ltc-style-content-title">{recordTitle[tab]}</div>
          <div className="ltc-style-content-menu">
            {menuList.map((item, index) => (
              <div
                className={`${tab === index ? "" : " hide"}`}
                key={item.status}
              >
                <ListeningTaskMenu
                  arr={item.arr}
                  status={item.status}
                  route={this.routeFn}
                  deleteFn={this.delRecord}
                  isBsa={true}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
}
export default BsaListenTaskComponent;
