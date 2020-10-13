import React, { Component } from "react";
import { Menu, Icon, message } from "antd";
import PubSub from "pubsub-js";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import { ListeningTaskMenu } from "../common/MenuComponent";
import { analysisClass, dataTransformMenu } from "../../utils/chapterName";
import { history } from "../../App";
import store from "../../redux/config/Store";
import { handleFetchPostJson } from "../../request/request";
import processApi from "../../fetch/processApi";
import fetchApi from "../../fetch/fetch";
import "../../style/listTaskComponent";
const recordTitle = {
  0: "分析记录（进行中）",
  1: "分析记录（成功）",
  2: "分析记录（失败）"
};

const menuListArr = [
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
export default class ListenTaskComponent extends Component {
  state = {
    headerArr: [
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
    menuList: JSON.parse(JSON.stringify(menuListArr)),
    // diversityArr: JSON.parse(JSON.stringify(menuList)),
    runningArr: [],
    // diversityRunning: [],
    tab: 1,
    taskAlert: false
  };
  project_id = null;
  runningArr = [];
  startBool = true;
  // diversityRunning = [];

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
    if (this.props.type === "diversity") {
      this.project_id =
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id;
    } else if (this.props.type === "transcriptome") {
      this.project_id =
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id;
    }

    // if (this.props.type === "diversity") {
    this.taskState();
    // }

    // 监听分析页面删除记录(接受)
    this.recordAnalysisPubSub = PubSub.subscribe(
      "delRecordAnalysis",
      (type, data) => {
        // if (this.props.type === "diversity") {
        this.taskState();
        // }
      }
    );
  }

  componentWillUnmount() {
    document.onclick = null;
    clearInterval(this.timer);
    PubSub.unsubscribe(this.recordAnalysisPubSub);
  }

  // 定时任务
  setIntervalTask = () => {
    // let { runningArr } = this.state;
    // clearInterval(this.timer);
    // this.timer = setInterval(() => {
    //   if (this.runningArr.length) {
    //     clearInterval(this.timer);
    //     this.runningArr.forEach((item, index) => {
    // this.taskPolling({
    //   project_id: this.project_id,
    //   task_id: item.task_id
    // });
    //     });
    //   } else {
    //     clearInterval(this.timer);
    //   }
    // }, 3000);

    new Promise((resolve, reject) => {
      clearTimeout(this.timer);
      resolve();
    }).then(() => {
      this.timer = setTimeout(() => {
        this.taskPolling({
          project_id: this.project_id,
          task_id: this.runningArr[0].task_id
        });
      }, 3000);
    });
  };

  // 数据处理
  dataFn = data => {
    if (!data) return;
    const { headerArr } = this.state;
    this.runningArr = [];
    let menuList = JSON.parse(JSON.stringify(menuListArr));
    data.forEach((item, index) => {
      if (item.state === "successful") {
        menuList[1].arr.push(item);
      } else if (item.state === "failed") {
        menuList[2].arr.push(item);
      } else {
        menuList[0].arr.push(item);
        this.runningArr.push(item);
      }
    });
    menuList.forEach((item, index) => {
      headerArr[index].count = item.arr.length;
      menuList[index].arr = dataTransformMenu(analysisClass, item.arr);
    });
    if (this.runningArr.length) {
      this.startBool = true;
    } else {
      this.startBool = false;
      clearTimeout(this.timer);
    }
    this.setState(
      {
        headerArr,
        menuList
      },
      () => {
        if (this.runningArr.length && this.startBool) {
          this.setIntervalTask();
        }
      }
    );
  };

  // 总任务接口
  taskState = () => {
    handleFetchPostJson(fetchApi.task_state, {
      project_id: this.project_id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.dataFn(data.task_list);
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 轮询接口
  taskPolling = params => {
    handleFetchPostJson(fetchApi.task_polling, params)
      .then(({ data }) => {
        if (data.code === 2000) {
          if (data.tag === "finish") {
            this.taskState();
          } else {
            this.setIntervalTask();
          }
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 删除记录号
  delRecord = (params, status) => {
    if (!params || status === "running") return;
    handleFetchPostJson(processApi.del_record, {
      // project_id: params.project_id,
      project_id: this.project_id,
      record: params.name,
      chapter: params.chapter,
      long_chapter: params.long_chapter
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          // 监听当前页删除记录(触发)
          PubSub.publish("delRecordTask", {
            ...params,
            operateType: "taskDelete",
            analysisType: this.props.type
          });
          // 触发记录列表
          PubSub.publish("reloadRecord", {
            ...params,
            analysisType: this.props.type
          });
          this.taskState();
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 路由跳转
  routeFn = (params, status) => {
    if (!params || !status || status === "running") return;
    if (location.pathname === params.route) {
      PubSub.publish("delRecordTask", {
        ...params,
        operateType: "taskRoute",
        analysisType: this.props.type
      });
    }
    history.push({
      pathname: params.route,
      state: {
        ...params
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
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
}
