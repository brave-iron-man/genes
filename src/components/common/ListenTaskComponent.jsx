import React, { Component } from "react";
import { Menu, Icon, message } from "antd";
import PubSub from "pubsub-js";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import { ListeningTaskMenu } from "../common/MenuComponent";
import {
  analysisClass,
  transcriptomeClass,
  dataTransformMenu
} from "../../utils/chapterName";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { storageParam } from "../../redux/actions/storageParams";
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
class ListenTaskComponent extends Component {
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
    runningArr: [],
    tab: 1,
    taskAlert: false
  };
  project_id = null;
  runningArr = [];
  count = 0;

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
        this.props.project_id ||
        (store.getState().paramData.param_data &&
          store.getState().paramData.param_data.project_id);
    } else if (this.props.type === "transcriptome") {
      this.project_id =
        this.props.project_id ||
        (store.getState().transcriptome.transcriptome_data &&
          store.getState().transcriptome.transcriptome_data.project_id);
    }

    this.taskState();

    // 监听分析页面删除记录(接受)
    this.recordAnalysisPubSub = PubSub.subscribe(
      "delRecordAnalysis",
      (type, data) => {
        console.log(type);
        console.log(data);
        console.log(789);
        this.taskState();
      }
    );
  }

  componentWillUnmount() {
    document.onclick = null;
    clearTimeout(this.timer);
    PubSub.unsubscribe(this.recordAnalysisPubSub);
  }

  // 定时任务
  setIntervalTask = () => {
    new Promise((resolve, reject) => {
      resolve();
    }).then(() => {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        clearTimeout(this.timer);
        if (this.count > this.runningArr.length - 1) {
          this.count = 0;
        }
        if (this.runningArr.length) {
          let params = this.project_id.startsWith("MD")
            ? { task_id: this.runningArr[this.count].task_id }
            : { record: this.runningArr[this.count].record };

          this.taskPolling({
            ...params,
            project_id: this.project_id
          });
        }
        ++this.count;
      }, 3000);
    });
  };

  // 数据处理
  dataFn = data => {
    if (!data) return;
    const { headerArr } = this.state;
    let recordArr = [];
    this.runningArr = [];
    let menuList = JSON.parse(JSON.stringify(menuListArr));
    data.forEach((item, index) => {
      if (item.state === "successful") {
        recordArr.push(item);
        menuList[1].arr.push(item);
      } else if (item.state === "failed") {
        recordArr.push(item);
        menuList[2].arr.push(item);
      } else {
        menuList[0].arr.push(item);
        this.runningArr.push(item);
      }
    });
    menuList.forEach((item, index) => {
      headerArr[index].count = item.arr.length;
      menuList[index].arr = dataTransformMenu(
        this.project_id.startsWith("MD") ? analysisClass : transcriptomeClass,
        item.arr,
        this.props.type
      );
    });

    // if (!this.runningArr.length) {
    //   this.count = 0;
    // }
    if (this.runningArr.length) {
      this.setIntervalTask();
    } else {
      this.count = 0;
    }
    this.props.storageParamAction({
      param_data: this.props.param_data,
      param_record: recordArr
    });
    this.setState({
      headerArr,
      menuList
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
          PubSub.publish("analysisTaskState", {
            type: "intelligent"
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 轮询接口
  taskPolling = params => {
    handleFetchPostJson(
      this.project_id.startsWith("MD")
        ? fetchApi.task_polling
        : fetchApi.trans_task_state,
      params
    )
      .then(({ data }) => {
        if (data.code === 2000) {
          if (data.tag !== "running") {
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
const mapStateToProps = state => {
  return {
    param_data: state.paramData.param_data,
    param_record: state.paramData.param_record
  };
};

const mapDispatchToProps = dispatch => {
  return {
    storageParamAction: bindActionCreators(storageParam, dispatch)
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(ListenTaskComponent);
