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
  0: "分析记录（失败）",
  1: "分析记录（成功）",
  2: "分析记录（进行中）"
};

const analysisTypeObj = {
  diversity: {
    arr: "diversityArr",
    running: "diversityRunning"
  }
};

const menuList = [
  {
    status: "failed",
    count: 0,
    arr: []
  },
  {
    status: "successful",
    count: 0,
    arr: []
  },
  {
    status: "running",
    count: 0,
    arr: []
  }
];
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
    diversityArr: JSON.parse(JSON.stringify(menuList)),
    status: "successful",
    diversityRunning: [],
    tab: 1,
    taskAlert: false
  };
  project_id = null;

  componentDidMount() {
    document.onclick = e => {
      e = window.event || e;
      let parentEle = document.getElementById("listen-task-component-style");
      if (parentEle.contains(e.target)) {
        console.log("app元素内，移除.hide");
      } else {
        this.setState({
          taskAlert: false
        });
        console.log("app元素外，添加.hide");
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

    if (this.props.type === "diversity") {
      this.taskState();
    }

    // 监听分析页面删除记录(接受)
    PubSub.subscribe("delRecordAnalysis", (type, data) => {
      if (this.props.type === "diversity") {
        this.taskState();
      }
    });
    let { diversityRunning } = this.state;
    // this.timer = setInterval(() => {
    //   if (diversityRunning.length) {
    //     diversityRunning.forEach((item, index) => {
    //       this.taskPolling({
    //         project_id: item.project_id,
    //         task_id: item.task_id
    //       });
    //     })
    //   }
    // }, 3000);
  }

  componentWillUnmount() {
    clearInterval(this.timer);
  }

  // 数据处理
  dataFn = data => {
    if (!data || !data.length) return;
    const { headerArr } = this.state;
    let diversityRunning = [];
    let diversityArr = JSON.parse(JSON.stringify(menuList));
    data.forEach((item, index) => {
      if (item.state === "successful") {
        diversityArr[1].arr.push(item);
      } else if (item.state === "failed") {
        diversityArr[0].arr.push(item);
      } else {
        diversityArr[2].arr.push(item);
        diversityRunning.push(item);
      }
    });
    diversityArr.forEach((item, index) => {
      headerArr[index].count = item.arr.length;
      diversityArr[index].arr = dataTransformMenu(analysisClass, item.arr);
    });
    console.log(diversityArr);
    this.setState({
      headerArr,
      diversityArr,
      diversityRunning
    });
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
      project_id: params.project_id,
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
    history.push({
      pathname: params.route,
      state: {
        ...params
      }
    });
    if (location.pathname === params.route && status === "successful") {
      PubSub.publish("delRecordTask", {
        ...params,
        operateType: "taskRoute",
        analysisType: this.props.type
      });
    }
  };

  // 记录切换
  tabFn = tab => {
    this.setState({
      tab
    });
  };

  render() {
    let { headerArr, status, diversityArr, tab } = this.state;
    return (
      <div
        className="listen-task-component-style"
        id="listen-task-component-style"
      >
        {/* 头部 */}
        <ul className="lt-component-style-ul clear">
          {headerArr.map((item, index) => (
            <li
              className="ltc-style-ul-li fr"
              key={item.icon}
              onClick={() => this.tabFn(index)}
            >
              <IconFontSymbol icon={item.icon} style={{ fontSize: 16 }} />
              <span className={item.class}>{item.count}</span>
            </li>
          ))}
        </ul>
        {/* 内容 */}
        <div className="lt-component-style-content">
          <div className="ltc-style-content-title">{recordTitle[tab]}</div>
          <div className="ltc-style-content-menu">
            {diversityArr.map((item, index) => (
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
