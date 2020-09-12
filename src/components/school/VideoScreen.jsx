import React, { Component } from "react";
import { Link } from "react-router-dom";
import { message } from "antd";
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
            onClick={() => fn(index)}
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
  const { arr } = props;
  return (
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
                <img src={item.surface} alt="图片" className="vlul-type-img" />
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
                    <div className="vlult-gradient-txt">{item.video_time}</div>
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
        value: "微生物多样性",
        checked: false
      }
    ],
    courseTitle: "课程教程",
    courseArr: [
      {
        value: "全部",
        checked: true
      },
      {
        value: "微生物多样性",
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
        value: "微生物多样性",
        checked: false
      }
    ],
    secondScreenArr: [
      {
        icon: "icon-hot",
        title: "最热视频",
        class: "ss-li-txt",
        activeClass: "ss-li-txt-active",
        checked: true
      },
      {
        icon: "icon-time",
        title: "最近更新",
        class: "ss-li-txt",
        activeClass: "ss-li-txt-active",
        checked: false
      }
    ],
    videoList: []
  };

  componentDidMount() {
    this.videoListFn({
      order_fileds: "page_view"
    });
  }

  // 视频列表
  videoListFn = params => {
    handleFetchPostJson(`${api.video_list}`, { ...params })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            videoList: data.video_list
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 筛选条件事件
  screenFn = (type, index) => {
    this.setState(changeChecked(this.state[type], type, index));
  };

  // 二级筛选条件事件
  secondScreenFn = index => {
    const { secondScreenArr } = this.state;
    secondScreenArr.forEach((item, i) => {
      secondScreenArr[i].checked = false;
    });
    secondScreenArr[index].checked = true;
    this.setState({
      secondScreenArr
    });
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
      videoList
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
              <VideoListComponent arr={videoList} />
            </div>
          </div>
        </div>
      </div>
    );
  }
}
