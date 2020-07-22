import React, { Component, Fragment } from "react";
import { Checkbox, message } from "antd";
import { Link } from "react-router-dom";
import { IconFont } from "../common/IconFontComponent";
import { history } from "../../App";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/cloudClass";
import "../../style/myCollection";

class List extends Component {
  render() {
    const { route, type, arr, batch, singleDel, time, change } = this.props;
    return (
      <ul className="mcc-content-ul">
        {arr.map((item, index) => (
          <li className="mccc-ul-li" key={index}>
            <div
              className={`mcccu-li-top ${batch ? "" : " mcccu-li-top--active"}`}
              // onClick={() => route(item, index, time)}
            >
              <Link
                to={{
                  pathname: `/cloudClassroom/video/single/${item.video_id}`
                }}
                target="_blank"
                onClick={e => {
                  if (batch) {
                    e.preventDefault();
                  }
                }}
              >
                <img
                  src={item.surface}
                  alt="mycollection"
                  className="mcccul-top-img"
                />
                <div className={`mcccul-top-mask${batch ? " show" : ""}`}></div>
                <IconFont icon="icon-video" iconClass="mcccul-top-play" />
              </Link>
              <div
                className="mcccul-top-del"
                onClick={e => {
                  e.stopPropagation();
                  singleDel(item.id, index, time);
                }}
              >
                <IconFont icon="icon-delete" iconClass="mcccult-del-icon" />
              </div>
              <div
                className={`mcccul-top-check${batch ? "" : " hide"}`}
                onClick={() => route(item, index, time)}
              >
                <Checkbox checked={item.checked} />
              </div>
            </div>
            <Link
              to={{
                pathname: `/cloudClassroom/video/single/${item.video_id}`
              }}
              target="_blank"
            >
              <div
                className="mcccu-li-title"
                // onClick={() => route(item, index, time)}
              >
                {item.video_name}
              </div>
            </Link>
            <div
              className={`mcccu-li-time${type === "collection" ? " hide" : ""}`}
            >
              {item.watch_time}
            </div>
          </li>
        ))}
      </ul>
    );
  }
}
export default class MyCollection extends Component {
  state = {
    batch: false,
    select: false,
    collectionArr: [
      // {
      //   checked: false
      // },
    ],
    historyArr: [
      // {
      //   time: "今天",
      //   arr: [
      //     {
      //       checked: false
      //     },
      //   ]
      // },
      // {
      //   time: "更早",
      //   arr: [
      //     {
      //       checked: false
      //     },
      //   ]
      // }
    ],
    empty: false
  };

  componentDidMount() {
    if (this.props.type === "history") {
      this.hisList();
    } else {
      this.colList();
    }
  }

  // 批量处理、取消
  batchFn = bool => {
    let { batch, historyArr, collectionArr } = this.state;
    if (batch) {
      if (this.props.type === "collection") {
        collectionArr.forEach((item, index) => {
          collectionArr[index].checked = false;
        });
      } else {
        historyArr.forEach((item, index) => {
          item.arr.forEach((value, i) => {
            historyArr[index].arr[i].checked = false;
          });
        });
      }
    }
    this.setState({
      select: false,
      batch: bool,
      historyArr,
      collectionArr
    });
  };

  // 全选
  selectAll = () => {
    let { historyArr, collectionArr, select } = this.state;
    select = select ? false : true;
    if (this.props.type === "collection") {
      collectionArr.forEach((item, index) => {
        collectionArr[index].checked = select;
      });
    } else {
      historyArr.forEach((item, index) => {
        item.arr.forEach((val, i) => {
          historyArr[index].arr[i].checked = select;
        });
      });
    }
    this.setState({
      select,
      historyArr,
      collectionArr
    });
  };

  // 全部删除
  delAll = () => {
    let { collectionArr, historyArr } = this.state;
    if (this.props.type === "collection") {
      let arr = [];
      collectionArr.forEach((item, index) => {
        if (item.checked) {
          arr.push(item.id);
        }
      });
      if (!arr.length) return;
      this.delCol(arr);
      // collectionArr = collectionArr.filter(
      //   (item, index) => item.checked !== true
      // );
    } else {
      // let arr = [...JSON.parse(JSON.stringify(historyArr))];
      // arr.forEach((item, index) => {
      //   historyArr[index].arr = historyArr[index].arr.filter(
      //     (value, i) => value.checked !== true
      //   );
      // });
      // historyArr = historyArr.filter((item, index) => item.arr.length !== 0);
      let arr = [];
      historyArr.forEach((item, index) => {
        item.arr.forEach((val, i) => {
          if (val.checked) {
            arr.push(val.id);
          }
        });
      });
      if (!arr.length) return;
      this.delHis(arr);
    }

    // this.setState({
    //   historyArr,
    //   collectionArr
    // });
  };

  // 跳转、单选
  goRoute = (params, index, time) => {
    let { collectionArr, historyArr, select } = this.state;
    if (this.state.batch) {
      if (time) {
        let curIndex = historyArr.findIndex((item, i) => item.time === time);
        historyArr[curIndex].arr[index].checked = historyArr[curIndex].arr[
          index
        ].checked
          ? false
          : true;
        let arr = [];
        historyArr.forEach((item, i) => {
          arr.push(...item.arr);
        });
        let selectIndex = arr.findIndex((item, i) => item.checked === false);
        select = selectIndex === -1 ? true : false;
      } else {
        collectionArr[index].checked = collectionArr[index].checked
          ? false
          : true;

        let selectIndex = collectionArr.findIndex(
          (item, i) => item.checked === false
        );
        select = selectIndex === -1 ? true : false;
      }
      this.setState({
        collectionArr,
        historyArr,
        select
      });
      return;
    }
    history.push({
      pathname: "/cloudClassroom/video",
      state: {
        ...params
      }
    });
  };
  // 单个删除
  singleDel = (id, index, time) => {
    // let { collectionArr, historyArr } = this.state;
    if (time) {
      this.delHis([id]);
      // let curIndex = historyArr.findIndex((item, i) => item.time === time);
      // historyArr[curIndex].arr.splice(index, 1);
      // historyArr = historyArr.filter((item, i) => item.arr.length !== 0);
    } else {
      this.delCol([id]);
      // collectionArr.splice(index, 1);
    }
    // this.setState({
    //   historyArr,
    //   collectionArr
    // });
  };

  // 播放历史列表
  hisList = () => {
    handleFetchGet(api.his_list)
      .then(res => {
        if (res.data.code === 2000) {
          let historyArr = [
            {
              time: "今天",
              arr: []
            },
            {
              time: "更早",
              arr: []
            }
          ];
          let current = new Date().toLocaleDateString();
          res.data.watch_list.forEach((item, index) => {
            if (current === new Date(item.watch_time).toLocaleDateString()) {
              historyArr[0].arr.push({
                ...item,
                checked: false
              });
            } else {
              historyArr[1].arr.push({
                ...item,
                checked: false
              });
            }
          });
          historyArr = historyArr.filter((item, index) => item.arr.length > 0);
          this.setState({
            historyArr,
            empty: res.data.watch_list.length ? false : true
          });
        } else {
          message.error(res.data.message);
          this.setState({
            empty: true
          });
        }
      })
      .catch(err => {
        this.setState({
          empty: true
        });
      });
  };

  // 播放历史删除
  delHis = arr => {
    handleFetchPostJson(api.del_his, {
      id_list: arr
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.hisList();
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {});
  };

  // 收藏列表
  colList = () => {
    handleFetchGet(api.col_list)
      .then(res => {
        if (res.data.code === 2000) {
          let collectionArr = [];
          res.data.collect_list.forEach((item, index) => {
            collectionArr.push({
              ...item,
              checked: false
            });
          });
          this.setState({
            collectionArr,
            empty: res.data.collect_list.length ? false : true
          });
        } else {
          message.error(res.data.message);
          this.setState({
            empty: true
          });
        }
      })
      .catch(err => {
        this.setState({
          empty: true
        });
      });
  };

  // 删除收藏
  delCol = arr => {
    handleFetchPostJson(api.del_col, {
      id_list: arr
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.colList();
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {});
  };

  render() {
    const { collectionArr, historyArr, batch, select, empty } = this.state;
    const { type } = this.props;
    return (
      <div
        className={`my-collection-component${
          type === "collection"
            ? !empty
              ? ""
              : " my-collection-component-height"
            : !empty
            ? ""
            : " my-collection-component-height"
        }`}
      >
        <div className="mc-component-gray"></div>
        <div className="mc-component-content">
          <div className="mcc-content-title">
            <div className="mccc-title-left">
              {type === "collection" ? "我的收藏" : "观看历史"}
            </div>
            {/* <div className="mccc-title-right">
              <IconFont icon="icon-delete" className="mccct-right-icon" />
              <span className="mccct-right-txt">清空历史</span>
            </div> */}
            <div className="mcc-title-right">
              <div
                className={`mcct-right-container${
                  type === "collection"
                    ? collectionArr.length
                      ? ""
                      : " hide"
                    : historyArr.length
                    ? ""
                    : " hide"
                }`}
              >
                <div
                  className={`mcctr-container-manage${batch ? " hide" : ""}`}
                  onClick={() => this.batchFn(true)}
                >
                  <IconFont
                    icon="icon-select1"
                    iconClass="mcctrc-manage-item1"
                  />
                  <span className="mcctrc-manage-item2">批量管理</span>
                </div>
                <div className={`mcctr-container-wrap${batch ? "" : " hide"}`}>
                  <div className="mcctrc-wrap-all" onClick={this.selectAll}>
                    {select ? "取消全选" : "全部"}
                  </div>
                  <div className="mcctrc-wrap-del" onClick={this.delAll}>
                    <IconFont
                      icon="icon-delete"
                      iconClass="mcctrcw-del-item1"
                    />
                    <span className="mcctrcw-del-item2">删除</span>
                  </div>
                  <div
                    className="mcctrc-wrap-cancel"
                    onClick={() => this.batchFn(false)}
                  >
                    取消
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            className={`mcc-content-nodata${
              type === "collection"
                ? !empty
                  ? " hide"
                  : ""
                : !empty
                ? " hide"
                : ""
            }`}
          >
            <div>
              <img
                src={require("../../image/history-collection.png")}
                alt="history-collection.png"
                className="mccc-nodata-img"
              />
              <div className="mccc-nodata-txt">
                暂无内容，快去看看精彩视频吧
              </div>
            </div>
          </div>
          <div
            className={`mcc-content-batch-box${
              type === "collection"
                ? !empty
                  ? ""
                  : " hide"
                : !empty
                ? ""
                : " hide"
            }`}
            // style={{
            //   padding: "60px 16px 0 24px"
            // }}
          >
            {/* <div className="mcc-content-batch">
              <div
                className={`mccc-batch-manage${batch ? " hide" : ""}`}
                onClick={() => this.batchFn(true)}
              >
                <IconFont icon="icon-select1" iconClass="mcccb-manage-item1" />
                <span className="mcccb-manage-item2">批量管理</span>
              </div>
              <div className={`mccc-batch-wrap${batch ? "" : " hide"}`}>
                <div className="mccc-batch-all" onClick={this.selectAll}>
                  {select ? "取消全选" : "全部"}
                </div>
                <div className="mccc-batch-del" onClick={this.delAll}>
                  <IconFont icon="icon-delete" iconClass="mcccb-del-item1" />
                  <span className="mcccb-del-item2">删除</span>
                </div>
                <div
                  className="mccc-batch-cancel"
                  onClick={() => this.batchFn(false)}
                >
                  取消
                </div>
              </div>
            </div> */}
            <div className="mcc-content-history">
              {type === "collection" ? (
                <List
                  route={this.goRoute}
                  type={type}
                  arr={collectionArr}
                  batch={batch}
                  singleDel={this.singleDel}
                />
              ) : (
                historyArr.map((item, index) => (
                  <Fragment key={item.time}>
                    <div className="mccc-history-title">
                      <IconFont
                        icon="icon-g_watch_history"
                        iconClass="mccch-title-item1"
                      />
                      <span className="mccch-title-item2">{item.time}</span>
                    </div>
                    <List
                      route={this.goRoute}
                      type={type}
                      arr={item.arr}
                      batch={batch}
                      time={item.time}
                      singleDel={this.singleDel}
                    />
                  </Fragment>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
}
