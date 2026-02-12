import React, { Component } from "react";
import { Input, Checkbox, Icon, Modal } from "antd";
import {
  reReplace,
  uuid,
  reD,
  telRe,
  isElevenNum,
  verifyRe,
  isSixVerify,
  userLenRe,
  userRe,
  passwordRe,
  passwordLenRe,
  excludeOther,
  storageFn
} from "../../utils/utils";
import {
  GETSERIALIZE,
  handleFetchGet,
  handleFetchPostJson
} from "../../request/request";
import api from "../../fetch/fetch";
import "../../style/registerRetrieve";

class ModalComponent extends Component {
  render() {
    return (
      <div className="modal-component-container">
        <div className="top-content">
          欢迎使用派森诺基因云平台！
          本协议系由派森诺生物科技股份有限公司GenesCloud云平台（以下简称GenesCloud）与使用GenesCloud服务的主体（包括但不限于个人、团队等，以下简称“用户”或“您”）对GenesCloud平台的使用及相关服务所订立的有效合约。
        </div>
        <div className="sub-title">
          请您在注册时务必仔细阅读并理解各项条款内容。GenesCloud有权在必要时候修改服务相关条款，如果用户不同意所改动的内容，可以主动取消获得的平台服务。如果用户继续享用平台服务，则视为接受本平台相关服务条款。GenesCloud保留随时修改或中断服务而不需要通知用户的权利。如果您对本协议的条款有疑问的，请通过派森诺相关业务部门进行询问，派森诺将向您解释条款内容。本协议适用于任何派森诺GenesCloud服务。
        </div>
        <div className="content-aontainer-modal">
          <div className="details-content">
            <div className="details-title">一、用户使用权责</div>
            <div className="contents">
              <div className="title1">1. 用户注册</div>
              <div className="list">
                在使用GenesCloud服务前，用户应填写真实有效的联系信息：联系方式、电子邮件地址，并设置密码等。您提供给GenesCloud的所有信息将受到GenesCloud的隐私条款的保护，您有责任在帐户个人信息设置页面中更新您的注册信息。
              </div>
            </div>
            <div className="contents">
              <div className="title1">2. 账号使用</div>
              <div className="list">
                云帐号使用权仅供购买者本人使用。注册用户不得转让，转借，出租，出售，分享或以其它方式转让账号与密码给任何第三方使用。
              </div>
            </div>
            <div className="contents">
              <div className="title1">3. 用户使用</div>
              <div className="list">
                若用户使用GenesCloud云服务的行为不符合本协议相关规定，GenesCloud在经由通知、举报等途径发现时有权做出独立判断，且有权在无需事先通知用户的情况下立即终止向用户提供部分或全部服务。
              </div>
              <div className="list">
                用户若通过GenesCloud云服务散布和传播反动、色情或其他违反国家法律、法规的信息，GenesCloud云服务的系统记录将可能作为用户违反法律法规的证据；因用户进行上述内容在GenesCloud云服务的上载、传播而导致任何第三方提出索赔要求或衍生的任何损害或损失，由用户自行承担全部责任。
              </div>
            </div>
          </div>

          <div className="details-content">
            <div className="details-title">二、服务内容</div>
            <div className="contents">
              <div className="title1">1. GenesCloud服务</div>
              <div className="list">
                GenesCloud云平台是一个通过技术服务向广大用户提供数据管理和分析的在线服务平台，服务本身对用户传输内容不做任何修改或编辑。
              </div>
            </div>
            <div className="contents">
              <div className="title1">2. 用户理解</div>
              <div className="list">
                GenesCloud可能会限制某些或所有用户在某段时间内访问或使用我们的部分服务，由于网站维护或计算机设备或其他原因，本网站和/或服务可能在某段时间内无法使用。
              </div>
              <div className="list">
                GenesCloud服务仅提供相关的网络服务，除此之外与相关网络服务有关的设备（如个人电脑、手机、及其他与接入互联网或移动网有关的装置）及所需的费用（如为接入互联网而支付的电话费及上网费、为使用移动网而支付的手机费）均应由用户自行负担。/或服务可能在某段时间内无法使用。
              </div>
            </div>
          </div>

          <div className="details-content">
            <div className="details-title">三、所有权</div>
            <div className="contents">
              <div className="title1 text-indent">
                GenesCloud保留对以下各项内容、信息完全的、不可分割的所有权及知识产权
              </div>
            </div>
            <div className="contents">
              <div className="title1">1. 平台所有权</div>
              <div className="list">
                除用户自行上传、传播的内容外，GenesCloud云服务及其所有元素，包括但不限于所有内容、数据、技术、软件、代码、用户界面以及与其相关的任何衍生作品，用户信息。
                未经GenesCloud云同意，上述资料均不得在任何媒体直接或间接发布、播放、出于播放或发布目的而改写或再发行，或者被用于其他任何商业目的。对于由上述资料产生或在传送或递交全部或部分上述资料过程中产生的延误、不准确、错误和遗漏或从中产生或由此产生的任何损害赔偿，GenesCloud不以任何形式向用户或任何第三方负法律、经济责任；
              </div>
            </div>
            <div className="contents">
              <div className="title1">2. 软件所有权</div>
              <div className="list">
                GenesCloud云服务为提供分析服务而使用的任何软件（包括但不限于软件中所含的任何图像、照片、动画、录像、录音、音乐、文字和附加程序、随附的帮助材料）的一切权利均属于该软件的著作权人，未经该软件的著作权人许可，用户不得对该软件进行反向工程（reverse
                engineer）、反向编译（decompile）或反汇编（disassemble），或以其他方式发现其原始编码，以及实施任何涉嫌侵害著作权的行为。
              </div>
            </div>
            <div className="contents">
              <div className="title1">3. 商标</div>
              <div className="list">
                服务标志及商标GenesCloud，其中包括但不限于“GenesCloud”和GenesCloud标志，是由派森诺所有的服务商标。任何其他商标、服务标志、标识或出现在服务中的第三方商业名称均为其用户所有的财产，非经所有者的书面同意，用户不得复制或使用这些商标、标志或商品名称。
              </div>
            </div>
          </div>

          <div className="details-content">
            <div className="details-title">四、数据权责</div>
            <div className="contents">
              <div className="title1">1. 提交数据</div>
              <div className="list">
                用户可以在任何时候根据本服务条款提交数据给GenesCloud，但必须保证上述数据符合适用的法律法规，并遵守适用的法律法规。成功提交的数据需要进行处理，您授予GenesCloud非独家的汇总和提交数据权利。
              </div>
            </div>
            <div className="contents">
              <div className="title1">2. 数据内容</div>
              <div className="list">
                用户不得滥用GenesCloud的服务，任何经由本服务以上传、张贴、发送即时信息、电子邮件或任何其他方式传送的资讯、资料、
                文字、软件、音乐、音讯、照片、图形、视讯、信息、用户的登记资料或其他资料（以下简称“内容”），无论系公开还是私下传送，均由内容提供者、使用者对其上传、使用行为自行承担责任。GenesCloud作为数据管理和分析的服务平台，无法控制经由本服务传送之内容，也无法对用户的使用行为进行全面控制，因此不能保证内容的合法性、正确性、完整性、真实性或品质；您已预知并同意将自行加以判断并承担所有风险，而不依赖于GenesCloud服务。
              </div>
            </div>
            <div className="contents">
              <div className="title1">3. 数据监控</div>
              <div className="list">
                GenesCloud有权对用户使用GenesCloud网络服务的情况进行监督，如经由通知、举报等途径发现用户在使用GenesCloud服务所提供的网络服务时违反任何本协议的规定，GenesCloud有权要求用户改正或直接采取一切GenesCloud认为必要的措施（包括但不限于更改或删除用户上载的内容、暂停或终止用户使用网络服务的权利）以减轻用户不当行为造成的影响。
              </div>
            </div>
          </div>

          <div className="details-content">
            <div className="details-title">五、承诺与保证</div>
            <div className="contents">
              <div className="title1 text-indent">
                用户保证，其在GenesCloud服务上传的内容不得并禁止直接或间接的：
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                1.
                利用GenesCloud云服务提供的网络服务上传、发布、传送或通过其他方式传播含有任何违反国家法律法规政策的信息、有害、威胁、辱骂、骚扰、诽谤、粗俗、攻击性、淫秽、色情、猥亵的内容，或其他GenesCloud认为的不良信息；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                2.
                以任何方式干扰或企图干扰GenesCloud服务或GenesCloud网站任何部分或功能的正常运行
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                3. 提交您明知是虚假、误导、不实，或不准确的用户内容；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                4.
                未经允许，进入计算机信息网络或者使用计算机信息网络资源的、对计算机信息网络功能进行删除、修改或者增加、存储、处理或者传输的数据和应用程序进行删除、修改或者增加的、故意破坏程序、危害计算机信息网络安全的行为；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                5. 发表侵犯他人的著作权、商标或商品秘密的内容；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                6.
                未事先经过原始用户的同意向任何非原始用户显示或以其他方式提供任何用户信息;
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                7.
                未经授权冒充他人或获取对GenesCloud服务的访问权；或者未经用户明确同意，让任何其他人亲自识别该用户；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                8. 发布垃圾广告或非法宣传产品或服务；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                9.
                宣传、教唆或参与任何多层次传销或传销、对通过服务获取的论坛发布恶意骚扰信息。
              </div>
              <div className="list">
                用户违反上述任何一款的保证，GenesCloud均有权就其情节，对其做出警告、屏蔽、直至取消资格的处罚；如因用户违反上述保证而给GenesCloud服务、GenesCloud服务用户或GenesCloud的任何合作伙伴造成损失，用户自行负责承担一切法律责任并赔偿损失。
              </div>
            </div>
          </div>

          <div className="details-content">
            <div className="details-title">六、知识产权保护</div>
            <div className="contents">
              <div className="title1 text-indent">
                如果用户上传的内容允许其他用户下载、查看、收听或以其他方式访问或分发，其必须保证该内容的发布和相关行为实施符合相关知识产权法律法规中相关的版权政策，包括但不限于：
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                1.
                用户在收到侵权通知之时，应立即删除或禁止访问声明的侵权内容，并同时联系递送通知的人员以了解详细信息。
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                2.
                用户知悉并同意GenesCloud将根据相关法律法规对第三方发出的合格的侵权通知进行处理，并按照要求删除或禁止访问声明的侵权内容，采用并实施适当的政策，以期杜绝在相应条件下重复侵权。
              </div>
            </div>
          </div>

          <div className="details-content">
            <div className="details-title">七、隐私保护</div>
            <div className="contents">
              <div className="title1 text-indent">
                GenesCloud充分尊重用户个人信息的保护，您在注册时向GenesCloud提供的所有信息将受GenesCloud隐私条款保护。GenesCloud不会公开或向第三方提供用户存储在GenesCloud云服务上的非公开内容，除非有下列情况：
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                1. 为维护GenesCloud的商标权、专利权及其他任何合法权益；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                2. 有关法律、法规规定或GenesCloud云服务合法服务程序规定；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                3. 其他依法需要公开、编辑或透露个人信息的情况。
              </div>
            </div>
          </div>

          <div className="details-content">
            <div className="details-title">八、免责声明</div>
            <div className="contents">
              <div className="title1 text-indent">
                鉴于网络服务的特殊性，您理解在使用GenesCloud服务过程中，可能会遇到不可抗力等风险因素，使本服务发生中断。如变更、中断或终止的网络服务属于免费网络服务，GenesCloud无需通知用户。出现上述情况时，GenesCloud将在第一时间内及时采取修复等措施，但由此造成的损失我们将在法律允许的范围内无需对任何用户或任何第三方承担任何责任。
              </div>
            </div>
            <div className="contents">
              <div className="title1 text-indent">
                在法律允许的范围内，GenesCloud对以下情形导致的服务中断或受阻不承担责任，包括但不限于：
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                1.
                在GenesCloud开放测试期间可能会存在程序错误，如因此类情况造成用户数据丢失，GenesCloud服务无需为此承担任何责任。在开放测试期间，用户应自行将上传的数据进行妥善备份；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                2.
                GenesCloud服务可在任何时候为任何原因变更本服务或删除其部分功能、可在任何时候取消或终止对用户的服务、并且取消或终止服务的决定不需要理由或通知用户，一旦服务取消，用户使用本服务的权利立即终止，
                用户在本服务中储存的任何信息可能无法恢复；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                3.
                GenesCloud服务需要定期或不定期地对提供网络服务的平台或相关的设备进行检修或者维护，如因此类情况而造成收费网络服务在合理时间内的中断，GenesCloud服务无需为此承担任何责任，但GenesCloud服务应尽可能事先进行通告；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                4. 用户的电脑软件、系统、硬件和通信线路出现故障；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                5. 受到计算机病毒、木马或其他恶意程序、黑客攻击的破坏；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                6. 用户操作不当，或者用户通过非GenesCloud授权的方式使用本服务；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                7. 其他GenesCloud无法控制或合理预见的情形。
              </div>
            </div>
            <div className="contents">
              <div className="title1 text-indent">
                您理解并同意，在使用本服务的过程中，可能会遇到网络信息或其他用户行为带来的风险，GenesCloud不对任何信息的真实性、适用性、合法性承担责任，也不对因侵权行为给您造成的损害负责。这些风险包括但不限于：
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                1.
                来自他人匿名或冒名的含有威胁、诽谤、令人反感或非法内容的信息；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                2.
                因使用本服务，遭受他人误导、欺骗或其他导致或可能导致的任何心理、生理上的伤害以及经济上的损失；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                3.
                由于用户授权第三方（包括第三方应用）访问/使用其GenesCloud服务空间的内容所导致的纠纷或损失，应由用户自行负责，与GenesCloud无关；
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                4. 其他因网络信息或用户行为引起的风险。
              </div>
            </div>
            <div className="contents">
              <div className="title1 text-indent">
                GenesCloud有权处理违法违规内容，但该权利不构成GenesCloud的义务或承诺，GenesCloud不保证及时发现违法行为或进行相应处理。
              </div>
            </div>
          </div>

          <div className="details-content">
            <div className="details-title">九、其他</div>
            <div className="contents">
              <div className="title1">
                1. 本协议最终解释权归GenesCloud所有。
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                2.
                本协议一经公布即生效，GenesCloud有权随时对协议内容进行修改，修改后的结果公布于GenesCloud服务网站上。如果不同意GenesCloud服务对本协议相关条款所做的修改，用户有权停止使用网络服务。如果用户继续使用网络服务，则视为用户接受GenesCloud对本协议相关条款所做的修改。
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                3.
                GenesCloud服务对于用户所有的通知均可通过网页公告、电子邮件、手机短信或常规的信件传送等方式进行；该等通知于发送之日视为已送达收件人。
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                4.
                本协议的订立、执行和解释及争议的解决均应适用中国法律并受中国法院管辖。如双方就本协议内容或其执行发生任何争议，双方应尽量友好协商解决；协商不成时，任何一方均可向GenesCloud所在地的人民法院提起诉讼。
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                5.
                本协议构成双方对本协议之约定事项及其他有关事宜的完整协议，除本协议规定的之外，未赋予本协议各方其他权利。
              </div>
            </div>
            <div className="contents">
              <div className="title1">
                6.
                如本协议中的任何条款无论因何种原因完全或部分无效或不具有执行力，本协议的其余条款仍应有效并且有约束力。
              </div>
            </div>
          </div>
        </div>
        <div></div>
      </div>
    );
  }
}

class Register extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tel: "",
      verify: "",
      vCount: 60,
      username: "",
      password: "",
      affirmpass: "",
      checkVal: false,
      tState: 0,
      tBlur: false,
      vState: 0,
      vBlur: false,
      uState: 0,
      uStateOne: 0,
      uStateTwo: 0,
      uStateThree: 0,
      uBlur: false,
      pState: 0,
      pStateOne: 0,
      pStateTwo: 0,
      pStateThree: 0,
      pBlur: false,
      aState: 0,
      aBlur: false,
      checkState: 0,
      sState: 0,
      timeState: 0,
      vTimer: null,
      failVal: "",
      rStart: false,
      modalVisible: false,
      inviteCodeValid: false,

      token: "",
      personalMessage: false,
      personal_params: {
        research_interests: "", //研究方向
        department: "", //单位
        jobtitle: "" //职称
      }
    };
  }

  componentDidMount() {
    const { inviteCode } = this.props.props.match.params;
    document.addEventListener("keypress", this.registerEnterKey);
    if (inviteCode) {
      this.checkCode(inviteCode);
    }
  }

  componentWillUnmount() {
    clearInterval(this.state.vTimer);
    document.removeEventListener("keypress", this.registerEnterKey);
  }

  registerEnterKey = e => {
    if (e.keyCode === 13) {
      this.registerFn();
    }
  };

  //手机号聚焦
  telFocus = e => {
    if (telRe.test(e.target.value)) {
      this.setState({
        tState: 0
      });
    } else if (isElevenNum.test(e.target.value)) {
      this.setState({
        tState: 2,
        tBlur: false
      });
    } else {
      this.setState({
        tState: 1,
        tBlur: false
      });
    }
  };

  // 手机号失焦
  telBlur = e => {
    this.setState({
      tState: 0,
      tBlur:
        !telRe.test(e.target.value) && isElevenNum.test(e.target.value)
          ? true
          : false
    });
  };

  // 判断手机的正确性
  telFn = e => {
    if (isElevenNum.test(e.target.value)) {
      if (telRe.test(e.target.value)) {
        this.setState({
          tState: 0,
          tel: e.target.value
        });
      } else {
        this.setState({
          tState: 2,
          tel: e.target.value
        });
      }
    } else {
      if (!e.target.value.length) {
        this.setState({
          tState: 1,
          tel: e.target.value
        });
      }
    }
  };

  // 发送验证码
  verifyBtn = () => {
    if (this.state.vCount === 60) {
      this.setState({
        timeState: 1
      });
      this.state.vTimer = setInterval(() => {
        if (this.state.vCount === 1) {
          clearInterval(this.state.vTimer);
          this.setState({
            vCount: 60,
            timeState: 2,
            rStart: false
          });
        } else {
          this.setState({
            vCount: --this.state.vCount
          });
        }
      }, 1000);
    }
  };

  //验证手机唯一性
  teluniqueFn = () => {
    if (!telRe.test(this.state.tel)) {
      this.setState({
        tBlur: true,
        tState: 2
      });
      return;
    }

    if (this.state.rStart || this.state.vCount !== 60) return;

    this.setState({
      rStart: true
    });
    GETSERIALIZE(api.telunique, this.state.tel).then(res => {
      if (res.data.code === 2000) {
        if (res.data.tel_count !== 0) {
          this.setState({
            tState: 3,
            rStart: false
          });
        } else {
          this.verifyBtn();
          this.messCodeFn();
        }
      } else {
        this.setState({
          rStart: false
        });
      }
    });
  };

  // 发送验证码接口
  messCodeFn = () => {
    //这是加密
    const RAW_KEY = new TextEncoder().encode(
      "#n8!zA2@vQABCTUOYRVHHJHGGFGGGHHJ"
    );
    function arrayBufferToBase64(buffer) {
      const bytes = new Uint8Array(buffer);
      let binary = "";
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    }

    // ---------- 导入密钥 ----------
    async function importKey(rawKey) {
      return await crypto.subtle.importKey(
        "raw",
        rawKey,
        { name: "AES-GCM", length: 256 },
        false, // 不可导出
        ["encrypt", "decrypt"]
      );
    }
    //这是加密

    async function encrypt(plaintext, key = RAW_KEY) {
      const cryptoKey = await importKey(key);
      const iv = crypto.getRandomValues(new Uint8Array(12)); // 12字节 IV
      const encodedPlaintext = new TextEncoder().encode(plaintext);

      // 加密：返回的 ciphertext 已包含密文 + 16字节认证标签
      const ciphertextWithTag = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv: iv },
        cryptoKey,
        encodedPlaintext
      );

      // 拼接：IV + 密文+tag
      const combined = new Uint8Array(iv.length + ciphertextWithTag.byteLength);
      combined.set(iv, 0);
      combined.set(new Uint8Array(ciphertextWithTag), iv.length);
      // console.log(arrayBufferToBase64(combined.buffer));
      // return arrayBufferToBase64(combined.buffer);
      // console.log(encodeURIComponent(arrayBufferToBase64(combined.buffer)));
      GETSERIALIZE(
        api.messCode,
        `${plaintext}?sign=${encodeURIComponent(
          arrayBufferToBase64(combined.buffer)
        )}`
      );
    }
    encrypt(this.state.tel);
  };

  // 判断用户名的唯一性
  useruniqueFn = () => {
    GETSERIALIZE(api.userunique, this.state.username).then(res => {
      if (res.data.user_count !== 0) {
        this.setState({
          uState: 4
        });
      }
    });
  };

  // 验证码聚焦
  verifyFocus = e => {
    if (verifyRe.test(e.target.value)) {
      this.setState({
        vState: 0
      });
    } else if (e.target.value.length !== 0) {
      this.setState({
        vState: 2,
        vBlur: false
      });
    } else {
      this.setState({
        vState: 1,
        vBlur: false
      });
    }
  };

  // 验证码失焦
  verifyBlur = e => {
    this.setState({
      vState: 0,
      vBlur:
        !verifyRe.test(e.target.value) && e.target.value.length !== 0
          ? true
          : false
    });
  };

  // 验证码
  verifyFn = e => {
    if (isSixVerify.test(e.target.value)) {
      if (verifyRe.test(e.target.value)) {
        this.setState({
          vState: 0,
          verify: e.target.value
        });
      } else {
        this.setState({
          vState: 2,
          verify: e.target.value
        });
      }
    } else {
      if (!e.target.value.length) {
        this.setState({
          vState: 1,
          verify: e.target.value
        });
      }
    }
  };

  //用户聚焦
  userFocus = e => {
    if (userLenRe.test(e.target.value) && !reD.test(e.target.value)) {
      this.setState({
        uState: this.state.uState !== 4 ? 2 : 4
      });
    } else if (e.target.value.length !== 0) {
      this.setState({
        uState: 2,
        uBlur: false
      });
    } else {
      this.setState({
        uState: 1,
        uBlur: false
      });
    }
  };

  // 用户失焦
  userBlur = e => {
    if (this.state.uState !== 4) {
      this.setState({
        uState: 0,
        uBlur:
          !(userLenRe.test(e.target.value) && !reD.test(e.target.value)) &&
          e.target.value.length !== 0
            ? true
            : false
      });
    }
  };

  // 用户
  userFn = e => {
    this.setState({
      username: e.target.value
    });

    if (userRe.test(e.target.value)) {
      this.setState({
        uStateThree: 1
      });
    } else {
      this.setState({
        uStateThree: 0
      });
    }

    if (userRe.test(e.target.value) && e.target.value.length !== 0) {
      if (e.target.value.length >= 6 && e.target.value.length <= 32) {
        this.setState({
          uStateOne: 1
        });
      } else {
        this.setState({
          uStateOne: 0
        });
      }

      if (!reD.test(e.target.value)) {
        this.setState({
          uStateTwo: 1
        });
      } else {
        this.setState({
          uStateTwo: 0
        });
      }

      if (userRe.test(e.target.value)) {
        this.setState({
          uStateThree: 1
        });
      } else {
        this.setState({
          uStateThree: 0
        });
      }

      this.setState(
        {
          uState: 2
        },
        () => {
          if (
            userLenRe.test(this.state.username) &&
            !reD.test(this.state.username)
          ) {
            this.useruniqueFn();
          }
        }
      );
    } else {
      if (!e.target.value.length) {
        this.setState({
          uState: 1,
          uStateOne: 0,
          uStateTwo: 0,
          uStateThree: 0
        });
      }
    }
  };

  // 密码聚焦
  passwordFocus = e => {
    if (
      passwordLenRe.test(e.target.value) &&
      !excludeOther.test(e.target.value)
    ) {
      this.setState({
        pState: 2
      });
    } else if (e.target.value.length !== 0) {
      this.setState({
        pState: 2,
        pBlur: false
      });
    } else {
      this.setState({
        pState: 1,
        pBlur: false
      });
    }
  };

  // 密码失焦
  passwordBlur = e => {
    if (
      e.target.value === this.state.affirmpass &&
      this.state.affirmpass.length !== 0
    ) {
      this.setState({
        aBlur: false
      });
    }
    this.setState({
      pState: 0,
      pBlur:
        !passwordLenRe.test(e.target.value) && e.target.value.length !== 0
          ? true
          : false
    });
  };

  // 密码
  passwordFn = e => {
    if (!excludeOther.test(e.target.value) && e.target.value.length !== 0) {
      if (e.target.value.length >= 6 && e.target.value.length <= 20) {
        this.setState({
          pStateOne: 1
        });
      } else {
        this.setState({
          pStateOne: 0
        });
      }

      if (passwordRe.test(e.target.value)) {
        this.setState({
          pStateTwo: 1
        });
      } else {
        this.setState({
          pStateTwo: 0
        });
      }

      if (e.target.value !== this.state.username) {
        this.setState({
          pStateThree: 1
        });
      } else {
        this.setState({
          pStateThree: 0
        });
      }

      this.setState({
        pState: 2,
        password: e.target.value
      });
    } else {
      if (!e.target.value.length && !excludeOther.test(e.target.value)) {
        this.setState({
          pState: 1,
          pStateOne: 0,
          pStateTwo: 0,
          pStateThree: 0,
          password: e.target.value
        });
      }
    }
  };

  // 确认密码聚焦
  affirmFocus = e => {
    if (e.target.value === this.state.password && e.target.value.length !== 0) {
      this.setState({
        aState: 0
      });
    } else if (e.target.value.length !== 0) {
      this.setState({
        aState: 2,
        aBlur: false
      });
    } else {
      this.setState({
        aState: 1,
        aBlur: false
      });
    }
  };

  // 确认密码失焦
  affirmBlur = e => {
    this.setState({
      aState: 0,
      aBlur:
        e.target.value !== this.state.password && e.target.value.length !== 0
          ? true
          : false
    });
  };

  // 确认密码
  affirmFn = e => {
    if (e.target.value.length !== 0 && !excludeOther.test(e.target.value)) {
      if (e.target.value === this.state.password) {
        this.setState({
          aState: 0,
          affirmpass: e.target.value
        });
      } else {
        this.setState({
          aState: 2,
          affirmpass: e.target.value
        });
      }
    } else {
      if (!e.target.value.length && !excludeOther.test(e.target.value)) {
        this.setState({
          aState: 1,
          affirmpass: e.target.value
        });
      }
    }
  };

  // check框
  checkFn = e => {
    if (e.target.checked) {
      this.setState({
        checkState: 0
      });
    } else {
      this.setState({
        checkState: 1
      });
    }
    this.setState({
      checkVal: e.target.checked
    });
  };

  // 邀请码验证
  checkCode = code => {
    handleFetchGet(`${api.checkcode}?code=${code}`).then(({ data }) => {
      this.setState({
        inviteCodeValid: data.code === 2000 ? true : false
      });
    });
  };

  // 注册
  registerFn = () => {
    // 手机
    if (!telRe.test(this.state.tel)) {
      this.setState({
        tState: 2,
        tBlur: true
      });
    }
    // 验证码
    if (!verifyRe.test(this.state.verify)) {
      this.setState({
        vState: 2,
        vBlur: true
      });
    }

    // 用户名
    if (!userLenRe.test(this.state.username) || reD.test(this.state.username)) {
      this.setState({
        uState: 3,
        uBlur: true
      });
    }

    // 密码
    if (
      !passwordLenRe.test(this.state.password) ||
      excludeOther.test(this.state.password)
    ) {
      if (this.state.uState !== 4) {
        this.setState({
          pState: 3,
          pBlur: true
        });
      }
    }

    // 确认密码
    if (
      this.state.affirmpass !== this.state.password ||
      this.state.affirmpass.length === 0
    ) {
      this.setState({
        aState: 2,
        aBlur: true
      });
    }

    // check框
    if (!this.state.checkVal) {
      this.setState({
        checkState: 1
      });
    }
    if (
      telRe.test(this.state.tel) &&
      this.state.tState !== 3 &&
      verifyRe.test(this.state.verify) &&
      userLenRe.test(this.state.username) &&
      !reD.test(this.state.username) &&
      this.state.uState !== 4 &&
      passwordLenRe.test(this.state.password) &&
      !excludeOther.test(this.state.password) &&
      this.state.affirmpass === this.state.password &&
      this.state.affirmpass.length !== 0 &&
      this.state.checkVal
    ) {
      this.setState({
        sState: 0
      });
      this.registerApi();
    }
  };

  handleOk = () => {
    this.setState({
      modalVisible: false
    });
  };

  handleCancel = e => {
    this.setState({
      modalVisible: false
    });
  };

  protocolBox = () => {
    this.setState({
      modalVisible: true
    });
  };

  // 注册接口
  registerApi = () => {
    const { match } = this.props.props;
    var params = {
      telephone: this.state.tel,
      mess_code: this.state.verify,
      username: this.state.username,
      password: this.state.password,
      user_uuid: uuid()
    };

    if (this.state.inviteCodeValid) {
      params.inviter = match.params.inviteCode;
    } else {
      params.password2 = this.state.affirmpass;
      params.agree_deal = this.state.checkVal;
    }

    handleFetchPostJson(
      this.state.inviteCodeValid ? api.user_register : api.register,
      params
    ).then(res => {
      if (res.data.code !== 2000) {
        this.setState({
          verify: "",
          sState: 1,
          failVal: res.data.message
        });
      } else {
        // this.setState({
        //   token: res.data.token,
        //   personalMessage: true
        // });
        storageFn("token", res.data.token);
        this.props.data(this.state.username, reReplace(this.state.tel));
      }
    });
  };

  personalChange = (e, name) => {
    const params = {};
    params[name] = e.target.value;
    this.setState({
      personal_params: params
    });
  };

  submitPersonalMessage = () => {
    console.log(this.state.personal_params);
    return false;
    storageFn("token", this.state.token);
    this.props.data(this.state.username, reReplace(this.state.tel));
  };

  render() {
    const { match } = this.props.props;
    const {
      modalVisible,
      tel,
      tBlur,
      tState,
      verify,
      vBlur,
      timeState,
      vCount,
      vState,
      username,
      uBlur,
      uState,
      uStateOne,
      uStateTwo,
      uStateThree,
      password,
      pBlur,
      pState,
      pStateOne,
      pStateTwo,
      pStateThree,
      affirmpass,
      aBlur,
      aState,
      checkState,
      sState,
      failVal,
      personal_params
    } = this.state;
    return (
      <div className="register-box register-retrieve">
        <Modal
          title="派森诺基因云（genescloud）服务协议"
          visible={modalVisible}
          onOk={this.handleOk}
          onCancel={this.handleCancel}
          footer={false}
          width={600}
          className="register-modal"
        >
          <ModalComponent />
        </Modal>

        {this.state.personalMessage ? (
          <div className="form-wrap personal-message-container">
            <div className="personal-top-title">
              <div className="left-text">完善信息</div>
              <div className="right-text">
                （可跳过，
                <a
                  onClick={() => {
                    window.open("/home", "_self");
                  }}
                >
                  立即体验&gt;
                </a>
                ）
              </div>
            </div>
            <div className="personal-tips">
              可完善以下信息，将为您提供更精准的服务和个性化体验。
            </div>
            <div className="personal-form-message">
              <div className="personal-detail">
                <div className="label">所属单位/机构名称</div>
                <Input
                  placeholder="请输入您的所属单位或机构名称"
                  value={personal_params.department}
                  onChange={e => this.personalChange(e, "department")}
                />
              </div>
              <div className="personal-detail">
                <div className="label">身份角色/职称</div>
                <Input
                  placeholder="请输入您的身份角色或职称"
                  value={personal_params.jobtitle}
                  onChange={e => this.personalChange(e, "jobtitle")}
                />
              </div>
              <div className="personal-detail">
                <div className="label">研究方向/关注领域</div>
                <Input
                  placeholder="请输入研究方向或关注领域"
                  value={personal_params.research_interests}
                  onChange={e => this.personalChange(e, "research_interests")}
                />
              </div>
            </div>

            <div
              className="personal-button"
              onClick={this.submitPersonalMessage}
            >
              保存信息
            </div>
          </div>
        ) : (
          <div
            className={`form-wrap ${
              match.params.inviteCode ? " form-wrap--invite" : ""
            }`}
          >
            <div className="form-box">
              <div className="title">欢迎注册基因云</div>
              <div className="tel-box">
                <Input
                  value={tel}
                  onChange={this.telFn}
                  onFocus={this.telFocus}
                  onBlur={this.telBlur}
                  placeholder="请输入手机号码"
                  className={`tel${tBlur ? " fail-border" : ""}`}
                />
                <div
                  className={`r-error r-error-empty${
                    tState ? " show" : " hide"
                  }`}
                >
                  <Icon type="caret-left" className="r-error-row" />
                  <div className="r-error-txt">
                    <div className="empty">
                      <span className="dot empty-item1"></span>
                      <span
                        className={`empty-item2${
                          tState === 2 || tState === 3 ? " fail-color" : ""
                        }`}
                      >
                        {tState === 1
                          ? "请输入手机号"
                          : tState === 2
                          ? "请输入正确的手机号"
                          : "该手机号已被注册"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="verify-box">
                <div className="verify-flex">
                  <Input
                    value={verify}
                    placeholder="请输入验证码"
                    onChange={this.verifyFn}
                    onBlur={this.verifyBlur}
                    onFocus={this.verifyFocus}
                    className={`verify${vBlur ? " fail-border" : ""}`}
                  />
                  <div className="verify-btn " onClick={this.teluniqueFn}>
                    {timeState
                      ? timeState === 1
                        ? vCount + "s后重新发送"
                        : "重新发送"
                      : "获取验证码"}
                  </div>
                </div>
                <div
                  className={`r-error r-error-empty${
                    vState ? " show" : " hide"
                  }`}
                >
                  <Icon type="caret-left" className="r-error-row" />
                  <div className="r-error-txt">
                    <div className="empty">
                      <span className="dot empty-item1"></span>
                      <span
                        className={`empty-item2${
                          vState === 2 || vState === 3 ? " fail-color" : ""
                        }`}
                      >
                        {vState === 1
                          ? "请输入验证码"
                          : vState === 2
                          ? "请输入6位验证码"
                          : "请输入有效的验证码"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="username-box">
                <Input
                  placeholder="请设置您的用户名"
                  value={username}
                  onChange={this.userFn}
                  onBlur={this.userBlur}
                  onFocus={this.userFocus}
                  name="register_name"
                  autoComplete="new-username"
                  className={`username ${uBlur ? " fail-border" : ""}`}
                />
                <div
                  className={`r-error${
                    uState
                      ? uState === 3 || uState === 4
                        ? " r-error-empty show"
                        : " r-error-nonempty show"
                      : " hide"
                  }`}
                >
                  <Icon type="caret-left" className="r-error-row" />
                  <div className="r-error-txt">
                    <div
                      className={uState !== 3 && uState !== 4 ? "show" : "hide"}
                    >
                      <span
                        className={`dot${
                          uState === 1 ? " inline-show" : " hide"
                        }`}
                      ></span>
                      <span
                        className={`${uState === 2 ? " inline-show" : " hide"}`}
                      >
                        <Icon
                          type={`${
                            uStateOne && uState === 2
                              ? "check-circle"
                              : "close-circle"
                          }`}
                          className={`title-icon${
                            uStateOne && uState === 2
                              ? " success-color"
                              : " fail-color"
                          }`}
                        />
                      </span>
                      <span>长度为6-32个字符</span>
                    </div>
                    <div
                      className={uState !== 3 && uState !== 4 ? "show" : "hide"}
                    >
                      <span
                        className={`dot${
                          uState === 1 ? " inline-show" : " hide"
                        }`}
                      ></span>
                      <span
                        className={`${uState === 2 ? " inline-show" : " hide"}`}
                      >
                        <Icon
                          type={`${
                            uStateTwo && uState === 2
                              ? "check-circle"
                              : "close-circle"
                          }`}
                          className={`title-icon${
                            uStateTwo && uState === 2
                              ? " success-color"
                              : " fail-color"
                          }`}
                        />
                      </span>
                      <span>不能为纯数字</span>
                    </div>
                    <div className={uState === 1 ? "show" : "hide"}>
                      <span className="dot"></span>
                      <span>用户名不可更改</span>
                    </div>
                    <div
                      className={uState !== 3 && uState !== 4 ? "show" : "hide"}
                    >
                      <span
                        className={`dot${
                          uState === 1 ? " inline-show" : " hide"
                        }`}
                      ></span>
                      <span
                        className={`${uState === 2 ? " inline-show" : " hide"}`}
                      >
                        <Icon
                          type={`${
                            uStateThree && uState === 2
                              ? "check-circle"
                              : "close-circle"
                          }`}
                          className={`title-icon${
                            uStateThree && uState === 2
                              ? " success-color"
                              : " fail-color"
                          }`}
                        />
                      </span>
                      <span>仅支持中英文、数字和下划线</span>
                    </div>
                    <div
                      className={`empty${
                        uState === 3 || uState === 4 ? " show " : " hide"
                      }`}
                    >
                      <span className="dot empty-item1"></span>
                      <span
                        className={`empty-item2${
                          uState === 3 || uState === 4 ? " fail-color" : ""
                        }`}
                      >
                        {uState === 4
                          ? "该用户名已被注册"
                          : username.length !== 0
                          ? "请输入正确的用户名"
                          : "请设置您的用户名"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="password-box">
                <Input
                  type="password"
                  value={password}
                  onChange={this.passwordFn}
                  onBlur={this.passwordBlur}
                  onFocus={this.passwordFocus}
                  placeholder="请输入您的密码"
                  className={`password${pBlur ? " fail-border" : ""}`}
                  name="register-password"
                  autoComplete="new-password"
                />
                <div
                  className={`r-error ${
                    pState
                      ? pState === 3
                        ? " r-error-empty show"
                        : " r-error-nonempty show"
                      : " hide"
                  }`}
                >
                  <Icon type="caret-left" className="r-error-row" />
                  <div className="r-error-txt">
                    <div className={pState !== 3 ? "show" : "hide"}>
                      <span
                        className={`dot${
                          pState === 1 ? " inline-show" : " hide"
                        }`}
                      ></span>
                      <span
                        className={`${pState === 2 ? " inline-show" : " hide"}`}
                      >
                        <Icon
                          type={`${
                            pStateOne && pState === 2
                              ? "check-circle"
                              : "close-circle"
                          }`}
                          className={`title-icon${
                            pStateOne && pState === 2
                              ? " success-color"
                              : " fail-color"
                          }`}
                        />
                      </span>
                      <span>长度为6-20个字符</span>
                    </div>
                    <div className={pState !== 3 ? "show" : "hide"}>
                      <span
                        className={`dot${
                          pState === 1 ? " inline-show" : " hide"
                        }`}
                      ></span>
                      <span
                        className={`${pState === 2 ? " inline-show" : " hide"}`}
                      >
                        <Icon
                          type={`${
                            pStateTwo && pState === 2
                              ? "check-circle"
                              : "close-circle"
                          }`}
                          className={`title-icon${
                            pStateTwo && pState === 2
                              ? " success-color"
                              : " fail-color"
                          }`}
                        />
                      </span>
                      <span>至少包含大小写字母、数字及特殊字符中的两种</span>
                    </div>
                    <div className={pState !== 3 ? "show" : "hide"}>
                      <span
                        className={`dot${
                          pState === 1 ? " inline-show" : " hide"
                        }`}
                      ></span>
                      <span
                        className={`${pState === 2 ? " inline-show" : " hide"}`}
                      >
                        <Icon
                          type={`${
                            pStateThree && pState === 2
                              ? "check-circle"
                              : "close-circle"
                          }`}
                          className={`title-icon${
                            pStateThree && pState === 2
                              ? " success-color"
                              : " fail-color"
                          }`}
                        />
                      </span>
                      <span>不能与用户名相同</span>
                    </div>
                    <div className={`empty${pState === 3 ? " show" : " hide"}`}>
                      <span className="dot empty-item1"></span>
                      <span
                        className={`empty-item2${
                          pState === 3 ? " fail-color" : ""
                        }`}
                      >
                        {password.length !== 0
                          ? "请输入正确的密码"
                          : "请输入您的密码"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="password-box">
                <Input
                  type="password"
                  value={affirmpass}
                  onChange={this.affirmFn}
                  onFocus={this.affirmFocus}
                  onBlur={this.affirmBlur}
                  placeholder="请再次输入您的密码"
                  className={`password${aBlur ? " fail-border" : ""}`}
                />
                <div
                  className={`r-error r-error-empty${
                    aState ? " show" : " hide"
                  }`}
                >
                  <Icon type="caret-left" className="r-error-row" />
                  <div className="r-error-txt">
                    <div className="empty">
                      <span className="dot empty-item1"></span>
                      <span
                        className={`empty-item2${
                          aState ? (aState !== 1 ? " fail-color" : "") : ""
                        }`}
                      >
                        {aState === 1
                          ? "请再次输入您的密码"
                          : affirmpass !== password && affirmpass.length !== 0
                          ? "两次密码输入的不一样"
                          : "请再次输入您的密码"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div
                className={`invite-code ${
                  match.params.inviteCode ? "" : " hide"
                }`}
              ></div>

              <div className="protocol-box">
                <Checkbox
                  onChange={this.checkFn}
                  className="protocol"
                  disabled={false}
                ></Checkbox>
                <span className="protocol-item1" onClick={this.protocolBox}>
                  《基因云用户协议》
                </span>
                <div
                  className={`r-error r-error-empty${
                    checkState ? " show" : " hide"
                  }`}
                >
                  <Icon type="caret-left" className="r-error-row" />
                  <div className="r-error-txt">
                    <div className="empty">
                      <span className="dot empty-item1"></span>
                      <span className="empty-item2 fail-color">
                        请勾选同意协议
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="register-btn linear-gradient-btn-hover">
                <div className="register-btn-item" onClick={this.registerFn}>
                  注册
                </div>
                <div
                  className={`r-error r-error-empty${
                    sState ? " show" : " hide"
                  }`}
                >
                  <Icon type="caret-left" className="r-error-row" />
                  <div className="r-error-txt">
                    <div className="empty">
                      <span className="dot empty-item1"></span>
                      <span className="empty-item2 fail-color">{failVal}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="recommend recommend-register">
                <div className="recommend-left"></div>
                <div className="recommend-center">
                  <span className="recommend-center-snow">*</span>
                  使用Google Chrome浏览器，体验更佳
                </div>
                <div className="recommend-right"></div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
}

export default Register;
