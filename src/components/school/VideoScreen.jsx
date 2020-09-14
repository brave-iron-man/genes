import React, { Component, Fragment } from "react";
import { Link } from "react-router-dom";
import { message, Pagination, ConfigProvider } from "antd";
import zhCN from "antd/es/locale/zh_CN";
import { history } from "../../App";
import HomeNav from "../../components/home/HomeNav";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import api from "../../fetch/cloudClass";
import { handleFetchPostJson } from "../../request/request";
import "../../style/videoScreen";

// 筛选事件
const changeChecked = (arr, type, index) => {
  if (
    !arr ||
    Object.prototype.toString.call(arr) !== "[object Array]" ||
    !arr.length
  )
    return;

  arr.map((item, i) => {
    arr[i].checked = false;
  });
  arr[index].checked = true;
  return { [type]: arr };
};

// 筛选字段
const screenParamsFn = (product, course, charge, secondScreen, page) => {
  if (!product || !course || !charge || !secondScreen) return;
  let params = {};
  let proIndex = product.findIndex((item, i) => item.checked === true);
  let couIndex = course.findIndex((item, i) => item.checked === true);
  let chaIndex = charge.findIndex((item, i) => item.checked === true);
  let secIndex = secondScreen.findIndex((item, i) => item.checked === true);
  params[secondScreen[secIndex].type] = "asc";
  params.page = page;
  if (proIndex) {
    params.product_type = product[proIndex].value;
  }
  if (couIndex) {
    params.class_type = course[couIndex].value;
  }
  if (chaIndex) {
    params.pay_type = charge[chaIndex].free;
  }
  return params;
};
// 筛选条件组件
const ScreenComponent = props => {
  const { title, arr, type, fn } = props;
  return (
    <div className="condition">
      <div className="condition-title">{title}:</div>
      <ul className="condition-type">
        {!!arr.length &&
          arr.map((item, index) => (
            <li
              className={`condition-type-li ${
                item.checked ? " condition-type-li-active" : ""
              }`}
              key={index}
              onClick={() => fn(type, index)}
            >
              {item.value}
            </li>
          ))}
      </ul>
    </div>
  );
};

// 二级筛选
const SecondScreenComponent = props => {
  const { arr, fn } = props;
  return (
    <ul className="second-screen">
      {!!arr.length &&
        arr.map((item, index) => (
          <li
            className="second-screen-li"
            key={index}
            onClick={() => fn(item.type, index)}
          >
            <IconFontSymbol icon={item.icon} style={{ fontSize: 16 }} />
            <span
              className={`${item.class} ${
                item.checked ? item.activeClass : ""
              }`}
            >
              {item.title}
            </span>
          </li>
        ))}
    </ul>
  );
};

// 浏览量转换
const playTimes = times => {
  // if (!times) return;
  let time = times;
  if (time >= 10000) {
    time = (time / 10000).toFixed(1) + "万";
    (time / 10000).toFixed;
  }
  return time;
};
// 视频组件
const VideoListComponent = props => {
  const { arr, pageSize, total, paginationChange } = props;
  return (
    <Fragment>
      <ul className="video-list-ul">
        {!!arr.length &&
          arr.map((item, index) => (
            <li className="vl-ul-li" key={item.video_id}>
              <Link
                to={{
                  pathname: `/cloudClassroom/video/single/${item.video_id}`
                }}
                target="_blank"
                onClick={e => {
                  if (!localStorage.getItem("token")) {
                    message.error("你还没有登录，请先登录！");
                    e.preventDefault();
                    return;
                  }
                }}
              >
                <div className="vlu-li-type">
                  <img
                    src={item.surface}
                    alt="图片"
                    className="vlul-type-img"
                  />
                  {/* <div className="vlul-type-star">
                <IconFont icon="icon-celebrity" iconClass="vlult-star-icon" />
                <span className="vlult-star-txt">明星视频</span>
              </div> */}
                  <div className="vlul-type-gradient">
                    <div
                      style={{
                        display: "inline-block",
                        position: "relative",
                        left: "50%",
                        top: "50%",
                        transform: "translate(-50%, -50%)",
                        textAlign: "center"
                      }}
                    >
                      <IconFont
                        icon="icon-video"
                        iconClass="vlult-gradient-icon"
                      />
                      <div className="vlult-gradient-txt">
                        {item.video_time}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
              <Link
                to={{
                  pathname: `/cloudClassroom/video/single/${item.video_id}`
                }}
                target="_blank"
                onClick={e => {
                  if (!localStorage.getItem("token")) {
                    message.error("你还没有登录，请先登录！");
                    e.preventDefault();
                    return;
                  }
                }}
              >
                <div className="vlu-li-title">{item.video_name}</div>
              </Link>
              <div className="vlu-li-condition">
                <div className="vlul-condition-item1">
                  <IconFont icon="icon-watch_video" style={{ fontSize: 14 }} />
                  <span style={{ marginLeft: 5 }}>
                    {`${playTimes(item.play_times)}人观看过`}
                  </span>
                </div>
                <div className="vlul-condition-item2">
                  {item.is_free ? "免费观看" : `¥${item.price}`}
                </div>
              </div>
            </li>
          ))}
      </ul>
      <div className={`video-list-pagination ${arr.length ? "" : " hide"}`}>
        <ConfigProvider locale={zhCN}>
          <Pagination
            total={total}
            showQuickJumper
            pageSize={pageSize}
            onChange={paginationChange}
            showTotal={(total, range) => {
              return "共有 " + total + " 条，每页 " + 10 + " 条";
            }}
          />
        </ConfigProvider>
      </div>
    </Fragment>
  );
};
export default class VideoScreen extends Component {
  state = {
    productTitle: "产品类型",
    productArr: [
      {
        value: "全部",
        checked: true
      },
      {
        value: "微生物群落多样性组成谱分析",
        checked: false
      },
      {
        value: "真核有参转录组分析",
        checked: false
      }
    ],
    courseTitle: "课程类型",
    courseArr: [
      {
        value: "全部",
        checked: true
      },
      {
        value: "云端实战",
        checked: false
      },
      {
        value: "分析解读",
        checked: false
      },
      {
        value: "案例解析",
        checked: false
      },
      {
        value: "QIIME2",
        checked: false
      }
    ],
    chargeTitle: "付费类型",
    chargeArr: [
      {
        value: "全部",
        checked: true
      },
      {
        value: "免费",
        free: true,
        checked: false
      },
      {
        value: "付费",
        free: false,
        checked: false
      }
    ],
    secondScreenArr: [
      {
        icon: "icon-hot",
        title: "最热视频",
        class: "ss-li-txt",
        activeClass: "ss-li-txt-active",
        checked: true,
        type: "page_view"
      },
      {
        icon: "icon-time",
        title: "最近更新",
        class: "ss-li-txt",
        activeClass: "ss-li-txt-active",
        checked: false,
        type: "launch_time"
      }
    ],
    videoList: [],
    page: 1,
    pageSize: 16,
    total: 0,
    emptyBool: false
  };

  componentDidMount() {
    this.videoListFn({
      page: 1,
      order_fileds: "page_view"
    });
  }

  // 视频列表
  videoListFn = params => {
    handleFetchPostJson(`${api.video_list}`, { ...params })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            total: data.count,
            videoList: data.video_list,
            emptyBool: data.video_list.length ? false : true
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 筛选条件事件
  screenFn = (type, index) => {
    let { secondScreenArr, page } = this.state;
    this.state[type][index].checked = true;
    this.setState(changeChecked(this.state[type], type, index));
    this.videoListFn(
      screenParamsFn(
        this.state.productArr,
        this.state.courseArr,
        this.state.chargeArr,
        secondScreenArr,
        page
      )
    );
  };

  // 二级筛选条件事件
  secondScreenFn = (type, index) => {
    const {
      secondScreenArr,
      productArr,
      courseArr,
      chargeArr,
      page
    } = this.state;
    secondScreenArr.forEach((item, i) => {
      secondScreenArr[i].checked = false;
    });
    secondScreenArr[index].checked = true;
    this.setState({
      secondScreenArr
    });
    this.videoListFn(
      screenParamsFn(productArr, courseArr, chargeArr, secondScreenArr, page)
    );
  };

  // 分页
  paginationChange = (page, pageSize) => {
    let { secondScreenArr, productArr, courseArr, chargeArr } = this.state;
    this.setState({
      page
    });
    this.videoListFn(
      screenParamsFn(productArr, courseArr, chargeArr, secondScreenArr, page)
    );
  };

  render() {
    let {
      productTitle,
      productArr,
      courseTitle,
      courseArr,
      chargeTitle,
      chargeArr,
      secondScreenArr,
      videoList,
      pageSize,
      total,
      emptyBool
    } = this.state;
    return (
      <div className="video-screen-container">
        {/* 导航栏 */}
        <HomeNav class="class-home" isClassroom={true} isColor={true} />
        {/* 内容区 */}
        <div className="vs-container-main">
          {/* 筛选条件 */}
          <div className="vsc-main-top">
            <ScreenComponent
              title={productTitle}
              arr={productArr}
              type="productArr"
              fn={this.screenFn}
            />
            <ScreenComponent
              title={courseTitle}
              arr={courseArr}
              type="courseArr"
              fn={this.screenFn}
            />
            <ScreenComponent
              title={chargeTitle}
              arr={chargeArr}
              type="chargeArr"
              fn={this.screenFn}
            />
          </div>
          {/* 二级筛选 */}
          <div className="vsc-main-bottom">
            <div className="vsc-main-bottom-screen">
              <SecondScreenComponent
                arr={secondScreenArr}
                fn={this.secondScreenFn}
              />
            </div>
            <div className="vscm-bottom-content">
              <div
                className={`vscm-bottom-content-data ${
                  emptyBool ? " hide" : ""
                }`}
              >
                <VideoListComponent
                  arr={videoList}
                  pageSize={pageSize}
                  total={total}
                  paginationChange={this.paginationChange}
                />
              </div>
              <div
                className={`vscm-bottom-content-nodata ${
                  emptyBool ? "" : " hide"
                }`}
              >
                <div className="vscmb-content-nodata-wrap">
                  <img
                    src={require("../../image/screen_nodata.png")}
                    className="vscmbc-nodata-wrap-img"
                    alt="screen_nodata.png"
                  />
                  <span className="vscmbc-nodata-wrap-txt">
                    抱歉，没有相关内容
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
