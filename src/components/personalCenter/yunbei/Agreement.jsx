import React, { Component } from "react";
import { Modal } from "antd";

class Agreement extends Component {
  render() {
    const modalTitle = <div className="agreement-title">云贝充值协议</div>;
    return (
      <Modal
        title={modalTitle}
        visible={this.props.visible}
        onCancel={() => this.props.handleCancel(false)}
        footer={null}
        width={600}
        className="recharge-agreement-container"
      >
        <div className="agreement-contents">
          <div className="article-all">
            <div className="article-content">
              欢迎使用派森诺基因云平台！《云贝充值协议》(以下简称为“本协议”)
              系由派森诺生物科技有限公司GenesCloud云平台（以下简称GenesCloud）与使用GenesCloud服务的主体（包括但不限于个人、团队等，以下简称“用户”或“您”）对GenesCloud平台的使用及相关服务所订立的有效合约。
              <span className="bold-container">
                您在使用云贝充值服务的同时应遵守本协议相关协议、规则、声明、公告、政策、活动规则等所有条款及后续修改。
              </span>
            </div>
            <div className="article-content">
              <span className="bold-container">
                您使用云贝充值服务前应当阅读并理解本协议，本协议中与您的权益（可能）存在重大关系的条款（包括免除其他方责任的条款、限制权利的条款、约定的争议解决方式及司法管辖条款等），派森诺基因云平台已采用字体加粗的方式来特别提醒您，请您留意重点查阅。
              </span>
            </div>
            <div className="article-content">
              <span className="bold-container">
                若您不同意本协议中所述任何条款或其后对协议条款的修改，请立即停止使用云贝充值服务，您使用云贝充值服务的行为（包括但不限于点击购买、支付等）将被视为已经仔细阅读、充分理解并毫无保留地接受本协议所有条款。
              </span>
            </div>
            <div className="article-content">
              <span className="bold-container">
                您购买和/或使用云贝时，可能会因为您使用的软件版本、设备、操作系统等不同以及第三方原因造成差别，由此可能给您带来的不便，您表示理解，并不会因此向派森诺基因云提出任何主张或追究派森诺基因云平台任何责任。
              </span>
            </div>
            <div className="article-content">
              <span className="bold-container">
                特别提示：
                <span className="text-line">
                  {" "}
                  如您尚未成年，请在法定监护人的陪同下阅读和判断是否同意本协议，请特别注意未成年人条款。未成年人行使和履行本协议项下的权利和义务视为已获得法定监护人的认可。{" "}
                </span>
              </span>
            </div>
          </div>
          <div className="article-all">
            <div className="article-title">一、 云贝</div>
            <div className="article-content">
              1.
              云贝是派森诺基因云为您提供的数字化商品，用于兑换派森诺基因云平台上的各种虚拟产品和增值服务。
            </div>
            <div className="article-content">
              2.
              您知悉并理解，云贝属于在线交付的数字化商品，云贝的购买费用系数字化商品价格，而不具有预付款性质或者定金、储值等性质，云贝购买成功后不可转让或逆向兑换（本协议另有约定的情形、因云贝服务存在重大瑕疵导致您完全无法使用等派森诺基因云平台违约的情形、法律法规要求必须退款的情形或经派森诺基因云平台判断后认为可以退款的情形除外）。
            </div>
            <div className="article-content">
              <span className="bold-container">
                3.
                您不得以营利等非个人使用目的获取/使用云贝，或通过赠与、出借、转让、销售、抵押、许可他人使用等方式获取/处置云贝。
              </span>
            </div>

            <div className="article-title">二、充值说明</div>
            <div className="article-content">
              1.
              本协议所称充值，指用户通过平台认可的支付方式线上购买“云贝”的交易，云贝可用于平台各类科研工具消耗，仅限派森诺基因云平台内使用。
            </div>
            <div className="article-content">
              <span className="bold-container">
                2.
                您在充值前，应仔细核对账号名称、购买数量、支付方式、支付金额等具体信息。您完成充值流程，除法律规定的情形及本协议另有约定外，平台不予退还您已充值的费用。
              </span>
            </div>
            <div className="article-content">
              <span className="bold-container">
                3.
                您购买时应通过平台认可的支付渠道，您必须为绑定的支付账户开户人/持有人，可合法、有效使用该账户且未侵犯任何第三方权益，否则因此造成支付账户实际所有人损失的，应由您自行负责解决并承担全部法律责任，如给平台造成损失的，您应向平台承担相应赔偿责任。
              </span>
            </div>
            <div className="article-content">
              <span className="bold-container">
                4.
                充值过程中，您使用的支付渠道服务商如收取手续费或其他任何费用的，均由您自行承担。因此您应确认支付金额及购买的云贝数量、手续费等，平台不介入您与支付渠道服务商之间的纠纷或争议。
              </span>
            </div>

            <div className="article-title">三、使用说明</div>
            <div className="article-content">
              1.
              云贝仅限平台内使用，具体使用范围、数量限制等依据平台提供的服务功能而定，您可在平台进行浏览，您理解并认可，平台不保证服务功能不发生变更、增减，但平台将尽可能为用户提供多样、丰富的服务，您签署本协议，即视为您对使用规则完全认可。
            </div>
            <div className="article-content">
              2. 您应谨慎、仔细核实充值信息，避免信息输入错误导致的损失，
              <span className="bold-container">
                您认可充值成功后，不得以错误或其他理由要求平台退还，充值后平台不提供任何退还或逆向兑换服务，亦不允许用户之间进行就云贝或其他平台虚拟货币兑换现金的任何形式的交易。
              </span>
              请您根据自己的实际需求购买相应数量的云贝。
            </div>

            <div className="article-title">四、免责声明</div>
            <div className="article-content">
              <span className="bold-container">
                如因您违反本协议导致平台暂停或终止您账号部分或全部服务的，平台不予任何赔偿或者补偿。
              </span>
            </div>
            <div className="article-content">
              如因系统故障或其他任何原因导致的处理错误，无论有利于平台还是有利于您，平台都有权在以电子邮件、电话、私信或其他合理方式通知您后纠正该错误。如果该错误导致您实际收到的数量少于您应获得的数量，则平台在确认该处理错误后会尽快将差额补足至您的账户中。如果该错误导致您实际收到的数量多于您应获得的数量，则无论错误的性质和原因如何，平台有权从您的账户中直接扣除差额。
            </div>
            <div className="article-content">
              发生下列情况时，平台免于承担法律责任：
            </div>
            <div className="article-content">
              1. 用户因使用第三方支付渠道充值过程中发生的相关争议；
            </div>
            <div className="article-content">
              2. 非平台原因导致的用户密码泄露或其他第三方导致的用户财产损失；
            </div>
            <div className="article-content">
              3.
              由不可抗力及情势变更导致的各种情况和纠纷；不可抗力和情势变更包括：黑客攻击、电信部门技术调整导致重大影响、政府管制导致的暂时关闭、病毒侵袭。
            </div>

            <div className="article-title">五、违约责任</div>
            <div className="article-content">
              除上文约定外，您还不得有以下行为：
            </div>
            <div className="article-content">
              1. 盗用、冒用他人平台账号进行充值或使用平台其他服务功能；
            </div>
            <div className="article-content">
              2.
              以任何系统BUG、漏洞、机器人软件、爬虫软件等非正当方式进行充值或获得服务的；
            </div>
            <div className="article-content">
              3.
              其他通过不正当手段或以违反诚实信用原则的行为进行充值或获取服务的。
            </div>
            <div className="article-content">
              如您违法本协议，平台有权暂停或终止您的账户部分或全部服务，且不退还或支付任何款项。如您的行为给平台或第三方造成损失的，您应负责赔偿全部损失，包括但不限于赔偿金、罚金、和解费、诉讼费、商誉损失、合理律师费支出等。情节严重的，平台有权主动或配合第三方将相关信息转交行政或司法机关。
            </div>

            <div className="article-title">六、适用及管辖</div>
            <div className="article-content">
              1.
              本协议的成立、生效、履行、解释及纠纷解决，适用中华人民共和国法律。本协议项下因与现行法律冲突而导致部分无效，不影响其他部分的效力。
            </div>
            <div className="article-content">
              2.
              如就本协议内容或执行发生任何争议，应尽量友好协商解决；协商不成时，则争议双方均一致同意将争议提交上海仲裁委员会按照其仲裁规则进行仲裁，仲裁裁决为一裁终局，对争议双方均有法律约束力。
            </div>
            <div className="article-content">
              3.
              本协议的标题仅为方便及阅读而设，并不影响正文中任何条款的含义或解释。
            </div>

            <div className="article-title">七、其他事项</div>
            <div className="article-content">
              1.
              您充分理解，因发展需要或其他原因，平台可能会变更服务内容，包括但不限于改变、扩大、暂停、限制、终止部分或全部服务内容。您同意，服务内容变更后，效力溯及您变更前持有的云贝及其他您因履行本协议获得的其他商品或权益。因此，本协议内容也会适时更新，您应当不定期查看本协议，及时了解更新内容。
            </div>
            <div className="article-content">
              2.
              平台不行使、未能及时行使或未充分行使本协议或按照法律规定所享有的权利，不应被视为放弃该权利，也不影响平台在将来行使该权利。
            </div>
            <div className="article-content">
              3.
              本协议中的任何条款因任何原因完全或部分无效的，其余条款仍应有效且具有约束力。
            </div>
            <div className="article-content">
              4.
              平台其他规则视为本协议的附件，您应在充值前审慎、完全、仔细阅读各项规则再确定是否进行充值。
            </div>
            <div className="article-content">
              5.
              本协议所有条款的标题仅为阅读方便，本身并无实际涵义，不能作为本协议涵义解释的依据。
            </div>
            <div className="article-content">
              6.
              如您对协议内容有任何疑问的，均可联系派森诺生物科技有限公司GenesCloud云平台(gc_support@personalbio.cn)。
            </div>
          </div>
        </div>
      </Modal>
    );
  }
}

export default Agreement;
